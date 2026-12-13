const Recipe = require("../models/Recipe");
const Cart = require("../models/cart");
const Product = require("../models/Product");
const { matchIngredients } = require("../services/ingredientMatchingService");

// Add matched recipe ingredients to the customer's cart
const addRecipeIngredientsToCart = async (req, res) => {
  try {
    const { recipeId, productIds } = req.body;

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    // Find the recipe belonging to this customer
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

    // Match recipe ingredients with available products
    const matchingResult = await matchIngredients(recipe.ingredients);

    if (matchingResult.matchedIngredients.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No matching products are available for this recipe",
      });
    }

    // If productIds are supplied, add only those selected products.
    // Otherwise, add all matched products.
    const selectedIds = Array.isArray(productIds)
      ? productIds.map(String)
      : matchingResult.matchedIngredients.map((item) =>
          item.productId.toString(),
        );

    const selectedIngredients = matchingResult.matchedIngredients.filter(
      (item) => selectedIds.includes(item.productId.toString()),
    );

    if (selectedIngredients.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid matched products were selected",
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    const addedProducts = [];
    const unavailableProducts = [];

    for (const ingredient of selectedIngredients) {
      const product = await Product.findOne({
        _id: ingredient.productId,
        isAvailable: true,
        stock: { $gt: 0 },
      });

      if (!product) {
        unavailableProducts.push(ingredient.productName);
        continue;
      }

      const existingItem = cart.items.find(
        (item) => item.product.toString() === product._id.toString(),
      );

      if (existingItem) {
        if (existingItem.quantity + 1 > product.stock) {
          unavailableProducts.push(product.name);
          continue;
        }

        existingItem.quantity += 1;
      } else {
        cart.items.push({
          product: product._id,
          quantity: 1,
        });
      }

      addedProducts.push(product.name);
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Recipe products processed for your cart",
      addedProducts,
      unavailableProducts,
      note: "Each selected product was added with quantity 1. Adjust quantities in your cart as needed.",
    });
  } catch (error) {
    console.error("Add recipe ingredients to cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add recipe ingredients to cart",
    });
  }
};

module.exports = {
  addRecipeIngredientsToCart,
};
