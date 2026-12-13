const express = require("express");
const router = express.Router();

const {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public route
router.get("/", getCategories);

// Admin-only routes
router.post("/", protect, authorizeRoles("admin"), createCategory);

router.put("/:id", protect, authorizeRoles("admin"), updateCategory);

router.delete("/:id", protect, authorizeRoles("admin"), deleteCategory);

module.exports = router;
