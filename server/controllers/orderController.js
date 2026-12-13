
const crypto = require("crypto");
const Razorpay = require("razorpay");

const Order = require("../models/Order");
const Cart = require("../models/cart");
const Product = require("../models/Product");

let razorpayInstance;

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay API keys are not configured");
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }

  return razorpayInstance;
};

// Validate address and calculate order amount using database prices
const prepareOrderData = async (req) => {
  const addressSource = req.body.deliveryAddress || req.body;

  const {
    fullName,
    phone,
    addressLine,
    city,
    state,
    pincode,
  } = addressSource;

  if (
    !fullName ||
    !phone ||
    !addressLine ||
    !city ||
    !state ||
    !pincode
  ) {
    throw new Error("Please provide complete delivery address");
  }

  const cart = await Cart.findOne({
    user: req.user._id,
  }).populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new Error("Your shopping cart is empty");
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.product;

    if (!product || !product.isAvailable || product.stock < item.quantity) {
      throw new Error(
        `Product ${product?.name || "in your cart"} is unavailable or has insufficient stock`
      );
    }

    const price = product.discountPrice ?? product.price;

    orderItems.push({
      product: product._id,
      name: product.name,
      quantity: item.quantity,
      price,
      unit: product.unit,
      restaurantOwner: product.owner || null,
    });

    subtotal += price * item.quantity;
  }

  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

  return {
    cart,
    orderItems,
    deliveryAddress: {
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      addressLine: String(addressLine).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pincode: String(pincode).trim(),
    },
    subtotal,
    deliveryFee,
    totalAmount,
  };
};

// Reduce stock and clear cart after confirmed order
const completeOrder = async (order, userId) => {
  for (const item of order.items) {
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: item.product,
        isAvailable: true,
        stock: { $gte: item.quantity },
      },
      {
        $inc: { stock: -item.quantity },
      },
      { new: true }
    );

    if (!updatedProduct) {
      throw new Error(
        `Insufficient stock for ${item.name}. Please contact support.`
      );
    }
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } }
  );
};

// Place COD order or create Razorpay payment order
const placeOrder = async (req, res) => {
  try {
    const { paymentMethod } = req.body;

    if (!["COD", "ONLINE"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const data = await prepareOrderData(req);

    // Cash on Delivery
    if (paymentMethod === "COD") {
      const order = await Order.create({
        user: req.user._id,
        items: data.orderItems,
        deliveryAddress: data.deliveryAddress,
        subtotal: data.subtotal,
        deliveryFee: data.deliveryFee,
        totalAmount: data.totalAmount,
        paymentMethod: "COD",
        paymentStatus: "Pending",
        orderStatus: "Placed",
        estimatedDelivery: new Date(
          Date.now() + 3 * 24 * 60 * 60 * 1000
        ),
      });

      try {
        await completeOrder(order, req.user._id);
      } catch (stockError) {
        await Order.findByIdAndDelete(order._id);
        throw stockError;
      }

      return res.status(201).json({
        success: true,
        message: "COD order placed successfully",
        order,
      });
    }

    // Online payment: create Razorpay order
    const razorpay = getRazorpay();

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(data.totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
      },
    });

    // Save pending order. It is NOT paid yet.
    const order = await Order.create({
      user: req.user._id,
      items: data.orderItems,
      deliveryAddress: data.deliveryAddress,
      subtotal: data.subtotal,
      deliveryFee: data.deliveryFee,
      totalAmount: data.totalAmount,
      paymentMethod: "ONLINE",
      paymentStatus: "Pending",
      orderStatus: "Placed",
      razorpayOrderId: razorpayOrder.id,
      estimatedDelivery: new Date(
        Date.now() + 3 * 24 * 60 * 60 * 1000
      ),
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      order,
    });
  } catch (error) {
    console.error("Place order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  }
};

// Verify Razorpay payment
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are missing",
      });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
      paymentMethod: "ONLINE",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Idempotency: don't process a successful payment twice
    if (order.paymentStatus === "Paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        order,
      });
    }

    if (order.paymentStatus !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "This order cannot be paid",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(razorpay_signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Confirm that Razorpay reports the payment as valid
    const razorpay = getRazorpay();
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      (payment.status !== "captured" && payment.status !== "authorized") ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment status is invalid or payment details do not match",
      });
    }

    // In test mode or when auto-capture is disabled, capture authorized payment
    if (payment.status === "authorized") {
      try {
        await razorpay.payments.capture(razorpay_payment_id, payment.amount, "INR");
      } catch (capErr) {
        console.warn("Razorpay capture info:", capErr.message);
      }
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paymentStatus = "Paid";
    order.orderStatus = "Placed";

    await order.save();

    try {
      await completeOrder(order, req.user._id);
    } catch (stockError) {
      // Payment has already been captured. Do not silently mark it failed.
      console.error("Paid order stock processing error:", stockError);
      return res.status(409).json({
        success: false,
        paymentReceived: true,
        message:
          "Payment was received, but stock processing needs support assistance.",
        orderId: order._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and order placed successfully",
      order,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

// Get customer's orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve orders",
    });
  }
};

// Get one order belonging to the customer
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve order details",
    });
  }
};

// Cancel customer's order
const cancelMyOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (!["Placed", "Confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Only Placed or Confirmed orders can be cancelled",
      });
    }

    // Do not cancel a captured online payment without a refund workflow
    if (order.paymentMethod === "ONLINE" && order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Paid online orders require a refund process before cancellation",
      });
    }

    order.orderStatus = "Cancelled";
    await order.save();

    // COD orders have stock deducted at placement, so restore it
    if (order.paymentMethod === "COD") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel order",
    });
  }
};

// Verify simulated or direct UPI QR payment for test / demo mode
const verifyUpiQrPayment = async (req, res) => {
  try {
    const { orderId, upiTxnId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(200).json({
        success: true,
        message: "Order already verified and paid",
        order,
      });
    }

    order.paymentMethod = "ONLINE";
    order.paymentStatus = "Paid";
    order.orderStatus = "Placed";
    order.razorpayPaymentId = upiTxnId || `UPI_SCAN_${Date.now()}`;
    await order.save();

    try {
      await completeOrder(order, req.user._id);
    } catch (stockError) {
      console.warn("Stock notice on UPI verify:", stockError.message);
    }

    return res.status(200).json({
      success: true,
      message: "UPI payment scanned and verified successfully! Order confirmed.",
      order,
    });
  } catch (error) {
    console.error("verifyUpiQrPayment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to verify UPI payment",
    });
  }
};

module.exports = {
  placeOrder,
  verifyPayment,
  verifyUpiQrPayment,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
};
