const express = require("express");

const router = express.Router();

const {
  checkRecipeIngredients,
} = require("../controllers/ingredientController");

const { protect } = require("../middleware/authMiddleware");

// Match recipe ingredients with available products
router.get("/match/:recipeId", protect, checkRecipeIngredients);

module.exports = router;
