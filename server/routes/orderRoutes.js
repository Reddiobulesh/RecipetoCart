
const express = require("express");

const router = express.Router();

const {
  placeOrder,
  verifyPayment,
  verifyUpiQrPayment,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");

// All customer order routes require authentication
router.use(protect);

// Create COD order or Razorpay payment order
router.post("/place", placeOrder);

// Verify Razorpay payment
router.post("/verify-payment", verifyPayment);

// Verify UPI QR Scanner payment
router.post("/verify-upi-qr", verifyUpiQrPayment);

// Get all orders of logged-in customer
router.get("/my-orders", getMyOrders);

// Cancel order
router.put("/:id/cancel", cancelMyOrder);

// Get order details by ID
router.get("/:id", getOrderById);

module.exports = router;
