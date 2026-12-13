const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/shopController");

const isShop = [protect, authorizeRoles("shop", "admin")];

// Dashboard & Analytics
router.get("/dashboard", isShop, ctrl.getDashboardStats);

// Profile
router.get("/profile", isShop, ctrl.getProfile);
router.put("/profile", isShop, ctrl.updateProfile);

// Grocery Products / Inventory
router.get("/products", isShop, ctrl.getMyProducts);
router.post("/products", isShop, ctrl.addProduct);
router.put("/products/:id", isShop, ctrl.updateProduct);
router.delete("/products/:id", isShop, ctrl.deleteProduct);
router.patch("/products/:id/toggle", isShop, ctrl.toggleAvailability);

// Categories
router.get("/categories", isShop, ctrl.getCategories);
router.post("/categories", isShop, ctrl.addCategory);

// Orders
router.get("/orders", isShop, ctrl.getMyOrders);
router.patch("/orders/:id/status", isShop, ctrl.updateOrderStatus);

module.exports = router;
