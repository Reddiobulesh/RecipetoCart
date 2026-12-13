const express = require("express");
const router = express.Router();

const {
  getDashboard,
  getAllCustomers,
  toggleCustomerStatus,
  getAllRestaurants,
  getAllShops,
  togglePartnerStatus,
} = require("../controllers/adminController");

const {
  getDashboardStats,
} = require("../controllers/adminDashboardController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All admin routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// Dashboard
router.get("/dashboard", getDashboard);
router.get("/dashboard/stats", getDashboardStats);

// Customer management
router.get("/customers", getAllCustomers);
router.put("/customers/:id/status", toggleCustomerStatus);

// Restaurant & Shop Partner management
router.get("/restaurants", getAllRestaurants);
router.get("/shops", getAllShops);
router.put("/partners/:id/status", togglePartnerStatus);

module.exports = router;
