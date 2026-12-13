const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/restaurantController");

const isRestaurant = [protect, authorizeRoles("restaurant", "admin")];

// Dashboard
router.get("/dashboard", isRestaurant, ctrl.getDashboardStats);

// Profile
router.get("/profile", isRestaurant, ctrl.getProfile);
router.put("/profile", isRestaurant, ctrl.updateProfile);

// Products / Menu
router.get("/products", isRestaurant, ctrl.getMyProducts);
router.post("/products", isRestaurant, ctrl.addProduct);
router.put("/products/:id", isRestaurant, ctrl.updateProduct);
router.delete("/products/:id", isRestaurant, ctrl.deleteProduct);
router.patch("/products/:id/toggle", isRestaurant, ctrl.toggleAvailability);

// Orders
router.get("/orders", isRestaurant, ctrl.getMyOrders);
router.patch("/orders/:id/status", isRestaurant, ctrl.updateOrderStatus);

// Categories (read-only)
router.get("/categories", isRestaurant, ctrl.getCategories);

module.exports = router;
