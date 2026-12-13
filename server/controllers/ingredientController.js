const Recipe = require("../models/Recipe");

const { matchIngredients } = require("../services/ingredientMatchingService");

// Match recipe ingredients with available store products
const checkRecipeIngredients = async (req, res) => {
  try {
    const { recipeId } = req.params;

    // Find recipe
    const recipe = await Recipe.findOne({
      _id: recipeId,
      $or: [{ createdBy: req.user._id }, { createdBy: null }],
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found or access denied",
      });
    }

    // Match recipe ingredients with products
    const result = await matchIngredients(recipe.ingredients);

    return res.status(200).json({
      success: true,
      message: "Ingredient matching completed",
      recipe: {
        id: recipe._id,
        title: recipe.title,
      },
      result,
    });
  } catch (error) {
    console.error("Ingredient matching error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to match ingredients",
    });
  }
};

module.exports = {
  checkRecipeIngredients,
};
