const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");

// ─── DASHBOARD STATS & INVENTORY ─────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const shopId = req.user._id;

    // All products owned by this shop
    const totalProducts = await Product.countDocuments({ owner: shopId });
    const availableProducts = await Product.countDocuments({ owner: shopId, isAvailable: true });
    const outOfStockProducts = await Product.countDocuments({ owner: shopId, stock: { $lte: 0 } });
    const lowStockProducts = await Product.countDocuments({ owner: shopId, stock: { $gt: 0, $lte: 5 } });

    // Inventory valuation
    const myProducts = await Product.find({ owner: shopId });
    const totalInventoryValue = myProducts.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0);

    const myProductIds = myProducts.map(p => p._id);
    const myProductIdSet = new Set(myProductIds.map(id => String(id)));
    const shopIdStr = String(shopId);

    const filterForShopItems = (items = []) =>
      items.filter(
        item =>
          myProductIdSet.has(String(item.product?._id || item.product)) ||
          String(item.restaurantOwner || "") === shopIdStr
      );

    const calcMyOrderTotal = (order) =>
      filterForShopItems(order.items).reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);

    // All orders that contain at least one product from this shop
    const allOrders = await Order.find({
      $or: [
        { "items.product": { $in: myProductIds } },
        { "items.restaurantOwner": shopId },
      ],
    })
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter(o => ["Placed", "Confirmed"].includes(o.orderStatus)).length;
    const processingOrders = allOrders.filter(o => o.orderStatus === "Preparing").length;
    const dispatchedOrders = allOrders.filter(o => o.orderStatus === "Out for Delivery").length;
    const deliveredOrders = allOrders.filter(o => o.orderStatus === "Delivered").length;
    const cancelledOrders = allOrders.filter(o => o.orderStatus === "Cancelled").length;

    const totalSales = allOrders
      .filter(o => o.orderStatus !== "Cancelled" && o.paymentStatus === "Paid")
      .reduce((sum, o) => sum + calcMyOrderTotal(o), 0);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = allOrders.filter(o => new Date(o.createdAt) >= todayStart).length;
    const todaySales = allOrders
      .filter(o => new Date(o.createdAt) >= todayStart && o.paymentStatus === "Paid")
      .reduce((sum, o) => sum + calcMyOrderTotal(o), 0);

    // Last 7 days sales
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
        sales: dayOrders.filter(o => o.paymentStatus === "Paid").reduce((s, o) => s + calcMyOrderTotal(o), 0),
      });
    }

    const recentOrders = allOrders.slice(0, 5).map(o => {
      const obj = o.toObject();
      obj.items = filterForShopItems(obj.items);
      obj.myTotal = calcMyOrderTotal(o);
      return obj;
    });

    return res.json({
      success: true,
      stats: {
        totalProducts,
        availableProducts,
        outOfStockProducts,
        lowStockProducts,
        totalInventoryValue,
        totalOrders,
        pendingOrders,
        processingOrders,
        dispatchedOrders,
        deliveredOrders,
        cancelledOrders,
        totalSales,
        todayOrders,
        todaySales,
        last7,
        recentOrders,
      },
    });
  } catch (error) {
    console.error("Shop getDashboardStats error:", error);
    return res.status(500).json({ success: false, message: "Failed to load shop dashboard stats" });
  }
};

// ─── PRODUCTS & GROCERIES ────────────────────────────────────────────────────
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ owner: req.user._id })
      .populate("category", "name")
      .sort({ createdAt: -1 });
    return res.json({ success: true, products });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch shop products" });
  }
};

const addProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, image, unit, stock, isAvailable } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({ success: false, message: "Name, price, and category are required" });
    }

    const cat = await Category.findById(category);
    if (!cat) return res.status(400).json({ success: false, message: "Invalid category selected" });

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
    return res.status(201).json({ success: true, message: "Grocery product added successfully", product: populated });
  } catch (error) {
    console.error("Shop addProduct error:", error);
    return res.status(500).json({ success: false, message: "Failed to add grocery product" });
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
    return res.json({ success: true, message: "Product updated successfully", product: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update product" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, message: "Product deleted from inventory" });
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
    return res.json({
      success: true,
      isAvailable: product.isAvailable,
      message: `Product marked as ${product.isAvailable ? "available" : "out of stock"}`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to toggle availability" });
  }
};

// ─── CATEGORIES MANAGEMENT (Add & List) ──────────────────────────────────────
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ name: 1 });
    return res.json({ success: true, categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch categories" });
  }
};

const addCategory = async (req, res) => {
  try {
    const { name, description, image } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }

    const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, "i") } });
    if (existing) {
      return res.status(400).json({ success: false, message: "A category with this name already exists" });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description || "",
      image: image || "",
    });

    return res.status(201).json({ success: true, message: "Category created successfully", category });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create category" });
  }
};

// ─── CUSTOMER ORDERS ─────────────────────────────────────────────────────────
const getMyOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const myProductIds = await Product.find({ owner: req.user._id }).distinct("_id");
    const myProductIdSet = new Set(myProductIds.map(id => String(id)));
    const shopIdStr = String(req.user._id);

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

    // Only display grocery items placed in this particular shop
    const orders = rawOrders.map(order => {
      const obj = order.toObject();
      obj.items = (obj.items || []).filter(item => {
        const prodId = String(item.product?._id || item.product || "");
        const prodOwner = String(item.product?.owner || item.restaurantOwner || "");
        return myProductIdSet.has(prodId) || prodOwner === shopIdStr;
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
    const order = await Order.findOne({ _id: req.params.id, "items.product": { $in: myProductIds } });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    order.orderStatus = orderStatus;
    if (orderStatus === "Delivered") {
      order.deliveredAt = new Date();
      if (order.paymentMethod === "COD") order.paymentStatus = "Paid";
    }
    await order.save();

    return res.json({ success: true, message: `Order marked as ${orderStatus}`, order });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update order status" });
  }
};

// ─── PROFILE ─────────────────────────────────────────────────────────────────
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
    const { name, phone, shopName, shopAddress } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone;
    if (shopName !== undefined) user.shopName = shopName;
    if (shopAddress !== undefined) user.shopAddress = shopAddress;
    await user.save();
    return res.json({ success: true, message: "Shop profile updated", user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};

module.exports = {
  getDashboardStats,
  getMyProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  toggleAvailability,
  getCategories,
  addCategory,
  getMyOrders,
  updateOrderStatus,
  getProfile,
  updateProfile,
};
