const express = require("express");

const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");

const {
  addRecipeIngredientsToCart,
} = require("../controllers/recipeCartController");

const { protect } = require("../middleware/authMiddleware");

// All cart routes require authentication
router.use(protect);

// Get cart
router.get("/", getCart);

// Add individual product
router.post("/add", addToCart);

// Add matched recipe ingredients
router.post("/add-recipe", addRecipeIngredientsToCart);

// Update product quantity
router.put("/update/:productId", updateCartItem);

// Remove product
router.delete("/remove/:productId", removeFromCart);

// Clear entire cart
router.delete("/clear", clearCart);

module.exports = router;
