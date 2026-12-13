const express = require("express");

const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  getActiveStores,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public - Get all available products
router.get("/", getProducts);

// Public - Get all registered active partner stores & restaurants
router.get("/stores", getActiveStores);

// Public - Get single product by ID
router.get("/:id", getProductById);

// Admin - Create product
router.post("/", protect, authorizeRoles("admin"), createProduct);

// Admin - Update product
router.put("/:id", protect, authorizeRoles("admin"), updateProduct);

// Admin - Delete product
router.delete("/:id", protect, authorizeRoles("admin"), deleteProduct);

module.exports = router;
