const User = require("../models/User");
const Product = require("../models/Product");
const Recipe = require("../models/Recipe");
const Order = require("../models/Order");

// Get admin dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    // Total customers
    const totalCustomers = await User.countDocuments({
      role: "customer",
    });

    // Total active products
    const totalProducts = await Product.countDocuments({
      isAvailable: true,
    });

    // Total recipes
    const totalRecipes = await Recipe.countDocuments();

    // Total orders
    const totalOrders = await Order.countDocuments();

    // Order status counts
    const orderStatusCounts = await Order.aggregate([
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    const orderCounts = {
      placedOrders: 0,
      confirmedOrders: 0,
      preparingOrders: 0,
      outForDeliveryOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
    };

    orderStatusCounts.forEach((item) => {
      if (item._id === "Placed") {
        orderCounts.placedOrders = item.count;
      } else if (item._id === "Confirmed") {
        orderCounts.confirmedOrders = item.count;
      } else if (item._id === "Preparing") {
        orderCounts.preparingOrders = item.count;
      } else if (item._id === "Out for Delivery") {
        orderCounts.outForDeliveryOrders = item.count;
      } else if (item._id === "Delivered") {
        orderCounts.deliveredOrders = item.count;
      } else if (item._id === "Cancelled") {
        orderCounts.cancelledOrders = item.count;
      }
    });

    // Pending orders include all orders not delivered or cancelled
    const pendingOrders = await Order.countDocuments({
      orderStatus: {
        $nin: ["Delivered", "Cancelled"],
      },
    });

    // Revenue from paid orders only
    const revenueResult = await Order.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
          orderStatus: { $ne: "Cancelled" },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$totalAmount",
          },
        },
      },
    ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Recent orders
    const recentOrders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    // Low-stock products
    const lowStockProducts = await Product.find({
      isAvailable: true,
      stock: { $lte: 5 },
    })
      .select("name price stock unit")
      .sort({ stock: 1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalProducts,
        totalRecipes,
        totalOrders,
        pendingOrders,
        totalRevenue,
        ...orderCounts,
        recentOrders,
        lowStockProducts,
      },
    });
  } catch (error) {
    console.error("Admin dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics",
    });
  }
};

module.exports = {
  getDashboardStats,
};
