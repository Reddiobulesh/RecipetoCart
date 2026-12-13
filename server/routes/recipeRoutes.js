const express = require("express");

const router = express.Router();

const {
  generateAIRecipe,
  getMyRecipes,
  getRecipeById,
  deleteRecipe,
} = require("../controllers/recipeController");

const { protect } = require("../middleware/authMiddleware");

// Logged-in customers can generate AI recipes
router.post("/generate", protect, generateAIRecipe);

// Get recipes created by the logged-in user
router.get("/my-recipes", protect, getMyRecipes);

// Get single recipe by ID
router.get("/:id", protect, getRecipeById);

// Delete recipe
router.delete("/:id", protect, deleteRecipe);

module.exports = router;
