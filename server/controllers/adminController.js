const User = require("../models/User");

// Admin dashboard
const getDashboard = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Welcome to the Admin Dashboard!",
      admin: {
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all customers
const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({
      role: "customer",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Toggle customer active status
const toggleCustomerStatus = async (req, res) => {
  try {
    const customer = await User.findOne({
      _id: req.params.id,
      role: "customer",
    }).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    customer.isActive = !customer.isActive;
    await customer.save();

    res.status(200).json({
      success: true,
      message: `Customer ${customer.isActive ? "activated" : "deactivated"} successfully`,
      customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// RESTAURANTS MANAGEMENT (ADMIN)
// ==========================================

const getAllRestaurants = async (req, res) => {
  try {
    const Product = require("../models/Product");
    const restaurants = await User.find({ role: "restaurant" })
      .select("-password")
      .sort({ createdAt: -1 });

    // Attach item count to each restaurant
    const populated = await Promise.all(
      restaurants.map(async (r) => {
        const itemCount = await Product.countDocuments({ owner: r._id });
        return {
          ...r.toObject(),
          itemCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populated.length,
      restaurants: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// GROCERY SHOPS MANAGEMENT (ADMIN)
// ==========================================

const getAllShops = async (req, res) => {
  try {
    const Product = require("../models/Product");
    const shops = await User.find({ role: "shop" })
      .select("-password")
      .sort({ createdAt: -1 });

    // Attach product count to each shop
    const populated = await Promise.all(
      shops.map(async (s) => {
        const productCount = await Product.countDocuments({ owner: s._id });
        return {
          ...s.toObject(),
          productCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populated.length,
      shops: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle status of any partner (restaurant or shop)
const togglePartnerStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user || (user.role !== "restaurant" && user.role !== "shop")) {
      return res.status(404).json({ success: false, message: "Partner not found" });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `${user.role === "restaurant" ? "Restaurant" : "Shop"} ${user.isActive ? "activated" : "deactivated"} successfully`,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboard,
  getAllCustomers,
  toggleCustomerStatus,
  getAllRestaurants,
  getAllShops,
  togglePartnerStatus,
};
