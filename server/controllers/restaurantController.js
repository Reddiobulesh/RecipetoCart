const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");

// ─── DASHBOARD STATS ──────────────────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const restaurantId = req.user._id;

    // All products owned by this restaurant
    const totalProducts = await Product.countDocuments({ owner: restaurantId });
    const availableProducts = await Product.countDocuments({ owner: restaurantId, isAvailable: true });

    // Get all products owned by this restaurant
    const myProducts = await Product.find({ owner: req.user._id }).select("_id");
    const myProductIds = myProducts.map(p => p._id);
    const myProductIdSet = new Set(myProductIds.map(id => String(id)));
    const restaurantIdStr = String(restaurantId);

    const filterForRestaurantItems = (items = []) =>
      items.filter(
        item =>
          myProductIdSet.has(String(item.product?._id || item.product)) ||
          String(item.restaurantOwner || "") === restaurantIdStr
      );

    const calcMyOrderTotal = (order) => {
      const scoped = filterForRestaurantItems(order.items);
      return scoped.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
    };

    // All orders that contain at least one product from this restaurant
    const allOrders = await Order.find({
      $or: [
        { "items.product": { $in: myProductIds } },
        { "items.restaurantOwner": restaurantId },
      ],
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter(o => ["Placed", "Confirmed"].includes(o.orderStatus)).length;
    const preparingOrders = allOrders.filter(o => o.orderStatus === "Preparing").length;
    const deliveredOrders = allOrders.filter(o => o.orderStatus === "Delivered").length;
    const cancelledOrders = allOrders.filter(o => o.orderStatus === "Cancelled").length;

    const totalEarnings = allOrders
      .filter(o => o.orderStatus !== "Cancelled" && o.paymentStatus === "Paid")
      .reduce((sum, o) => sum + calcMyOrderTotal(o), 0);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = allOrders.filter(o => new Date(o.createdAt) >= todayStart).length;
    const todayEarnings = allOrders
      .filter(o => new Date(o.createdAt) >= todayStart && o.paymentStatus === "Paid")
      .reduce((sum, o) => sum + calcMyOrderTotal(o), 0);

    // Last 7 days chart data
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d);
      dEnd.setHours(23, 59, 59, 999);
      const dayOrders = allOrders.filter(o => {
        const c = new Date(o.createdAt);
        return c >= d && c <= dEnd;
      });
      last7.push({
        date: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
        orders: dayOrders.length,
        earnings: dayOrders.filter(o => o.paymentStatus === "Paid").reduce((s, o) => s + calcMyOrderTotal(o), 0),
      });
    }

    const recentOrders = allOrders.slice(0, 5).map(o => {
      const obj = o.toObject();
      obj.items = filterForRestaurantItems(obj.items);
      obj.myTotal = calcMyOrderTotal(o);
      return obj;
    });

    return res.json({
      success: true,
      stats: {
        totalProducts,
        availableProducts,
        totalOrders,
        pendingOrders,
        preparingOrders,
        deliveredOrders,
        cancelledOrders,
        totalEarnings,
        todayOrders,
        todayEarnings,
        last7,
        recentOrders,
      },
    });
  } catch (error) {
    console.error("getDashboardStats error:", error);
    return res.status(500).json({ success: false, message: "Failed to load dashboard stats" });
  }
};

// ─── MENU / PRODUCTS ──────────────────────────────────────────────────────────
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ owner: req.user._id })
      .populate("category", "name")
      .sort({ createdAt: -1 });
    return res.json({ success: true, products });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch products" });
  }
};

const addProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, image, unit, stock, isAvailable } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({ success: false, message: "Name, price, and category are required" });
    }

    // Verify category exists
    const cat = await Category.findById(category);
    if (!cat) return res.status(400).json({ success: false, message: "Invalid category" });

    const product = await Product.create({
      name: name.trim(),
      description: description || "",
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      category,
      image: image || "",
      unit: unit || "piece",
      stock: Number(stock) || 0,
      isAvailable: isAvailable !== false,
      owner: req.user._id,
    });

    const populated = await Product.findById(product._id).populate("category", "name");
    return res.status(201).json({ success: true, message: "Product added successfully", product: populated });
  } catch (error) {
    console.error("addProduct error:", error);
    return res.status(500).json({ success: false, message: "Failed to add product" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const { name, description, price, discountPrice, category, image, unit, stock, isAvailable } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (discountPrice !== undefined) product.discountPrice = discountPrice ? Number(discountPrice) : null;
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = image;
    if (unit !== undefined) product.unit = unit;
    if (stock !== undefined) product.stock = Number(stock);
    if (isAvailable !== undefined) product.isAvailable = Boolean(isAvailable);

    await product.save();
    const populated = await Product.findById(product._id).populate("category", "name");
    return res.json({ success: true, message: "Product updated", product: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update product" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete product" });
  }
};

const toggleAvailability = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    product.isAvailable = !product.isAvailable;
    await product.save();
    return res.json({ success: true, isAvailable: product.isAvailable, message: `Product marked as ${product.isAvailable ? "available" : "unavailable"}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to toggle availability" });
  }
};

// ─── ORDERS ───────────────────────────────────────────────────────────────────
const getMyOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    // Get all product IDs owned by this restaurant
    const myProductIds = await Product.find({ owner: req.user._id }).distinct("_id");
    const myProductIdSet = new Set(myProductIds.map(id => String(id)));
    const restaurantIdStr = String(req.user._id);

    const filter = {
      $or: [
        { "items.product": { $in: myProductIds } },
        { "items.restaurantOwner": req.user._id },
      ],
    };
    if (status && status !== "All") filter.orderStatus = status;

    const total = await Order.countDocuments(filter);
    const rawOrders = await Order.find(filter)
      .populate("user", "name email phone")
      .populate("items.product", "name image owner")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Only display items placed in this particular restaurant
    const orders = rawOrders.map(order => {
      const obj = order.toObject();
      obj.items = (obj.items || []).filter(item => {
        const prodId = String(item.product?._id || item.product || "");
        const prodOwner = String(item.product?.owner || item.restaurantOwner || "");
        return myProductIdSet.has(prodId) || prodOwner === restaurantIdStr;
      });
      obj.myTotal = obj.items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
      return obj;
    });

    return res.json({ success: true, orders, total, page: Number(page) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const validStatuses = ["Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    const myProductIds = await Product.find({ owner: req.user._id }).distinct("_id");
    const order = await Order.findOne({
      _id: req.params.id,
      $or: [
        { "items.restaurantOwner": req.user._id },
        { "items.product": { $in: myProductIds } },
      ],
    });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    order.orderStatus = orderStatus;
    if (orderStatus === "Delivered") {
      order.deliveredAt = new Date();
      if (order.paymentMethod === "COD") order.paymentStatus = "Paid";
    }
    await order.save();

    return res.json({ success: true, message: `Order status updated to ${orderStatus}`, order });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update order status" });
  }
};

// ─── PROFILE ──────────────────────────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch profile" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, restaurantName, restaurantAddress } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone;
    if (restaurantName !== undefined) user.restaurantName = restaurantName;
    if (restaurantAddress !== undefined) user.restaurantAddress = restaurantAddress;
    await user.save();
    return res.json({ success: true, message: "Profile updated", user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};

// ─── CATEGORIES (read-only for restaurant) ────────────────────────────────────
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ name: 1 });
    return res.json({ success: true, categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch categories" });
  }
};

module.exports = {
  getDashboardStats,
  getMyProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  toggleAvailability,
  getMyOrders,
  updateOrderStatus,
  getProfile,
  updateProfile,
  getCategories,
};
