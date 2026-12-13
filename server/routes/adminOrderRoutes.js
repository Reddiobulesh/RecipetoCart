const express = require("express");

const router = express.Router();

const {
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/adminOrderController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// Get all customer orders
router.get("/", getAllOrders);

// Update order status
router.put("/:id/status", updateOrderStatus);

module.exports = router;
