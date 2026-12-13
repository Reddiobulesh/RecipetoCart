const Recipe = require("../models/Recipe");
const { generateRecipe } = require("../services/geminiService");

// Generate recipe using Gemini AI
const generateAIRecipe = async (req, res) => {
  try {
    const { ingredients, dietaryType, cookingTime, servings } = req.body;

    if (
      !Array.isArray(ingredients) ||
      ingredients.length === 0 ||
      ingredients.some((item) => typeof item !== "string" || !item.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid list of ingredients",
      });
    }

    if (ingredients.length > 30) {
      return res.status(400).json({
        success: false,
        message: "You can provide a maximum of 30 ingredients",
      });
    }

    const allowedDietaryTypes = [
      "Vegetarian",
      "Non-Vegetarian",
      "Vegan",
      "Eggetarian",
    ];

    const selectedDiet = dietaryType || "Vegetarian";

    if (!allowedDietaryTypes.includes(selectedDiet)) {
      return res.status(400).json({
        success: false,
        message: "Invalid dietary preference",
      });
    }

    const time = Number(cookingTime || 30);
    const servingCount = Number(servings || 2);

    if (!Number.isInteger(time) || time < 1 || time > 300) {
      return res.status(400).json({
        success: false,
        message: "Cooking time must be between 1 and 300 minutes",
      });
    }

    if (
      !Number.isInteger(servingCount) ||
      servingCount < 1 ||
      servingCount > 20
    ) {
      return res.status(400).json({
        success: false,
        message: "Servings must be between 1 and 20",
      });
    }

    const generatedRecipe = await generateRecipe({
      ingredients: ingredients.map((item) => item.trim()),
      dietaryType: selectedDiet,
      cookingTime: time,
      servings: servingCount,
    });

    if (
      !generatedRecipe.title ||
      !Array.isArray(generatedRecipe.ingredients) ||
      !Array.isArray(generatedRecipe.instructions) ||
      generatedRecipe.instructions.length === 0
    ) {
      throw new Error("AI returned an invalid recipe");
    }

    const recipe = await Recipe.create({
      ...generatedRecipe,
      cookingTime: generatedRecipe.cookingTime || time,
      servings: generatedRecipe.servings || servingCount,
      dietaryType: selectedDiet,
      generatedByAI: true,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "AI recipe generated successfully",
      recipe,
    });
  } catch (error) {
    console.error("Recipe generation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate recipe. Please try again.",
    });
  }
};

// Get recipes created by logged-in user
const getMyRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({
      createdBy: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: recipes.length,
      recipes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch recipes",
    });
  }
};

// Get single recipe by ID
const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      $or: [{ createdBy: req.user._id }, { createdBy: null }],
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    return res.status(200).json({
      success: true,
      recipe,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch recipe",
    });
  }
};

// Delete recipe created by logged-in user
const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found or cannot be deleted",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Recipe deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete recipe",
    });
  }
};

module.exports = {
  generateAIRecipe,
  getMyRecipes,
  getRecipeById,
  deleteRecipe,
};
