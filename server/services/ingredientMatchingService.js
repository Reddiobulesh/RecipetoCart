const Product = require("../models/Product");

// Normalize ingredient names for matching
const normalizeName = (name) => {
  return name.toLowerCase().trim().replace(/s$/, "");
};

// Match recipe ingredients with store products
const matchIngredients = async (ingredients) => {
  const products = await Product.find({
    isAvailable: true,
    stock: { $gt: 0 },
  }).populate("category", "name");

  const matchedIngredients = [];
  const missingIngredients = [];

  for (const ingredient of ingredients) {
    const requestedName = normalizeName(ingredient.name);

    const matchedProduct = products.find((product) => {
      const productName = normalizeName(product.name);

      return (
        productName === requestedName ||
        productName.includes(requestedName) ||
        requestedName.includes(productName)
      );
    });

    if (matchedProduct) {
      matchedIngredients.push({
        ingredientName: ingredient.name,
        requiredQuantity: ingredient.quantity,
        requiredUnit: ingredient.unit,
        productId: matchedProduct._id,
        productName: matchedProduct.name,
        productPrice: matchedProduct.discountPrice ?? matchedProduct.price,
        availableStock: matchedProduct.stock,
        productUnit: matchedProduct.unit,
        inStock: true,
      });
    } else {
      missingIngredients.push({
        ingredientName: ingredient.name,
        requiredQuantity: ingredient.quantity,
        requiredUnit: ingredient.unit,
        inStock: false,
      });
    }
  }

  return {
    totalIngredients: ingredients.length,
    matchedCount: matchedIngredients.length,
    missingCount: missingIngredients.length,
    matchedIngredients,
    missingIngredients,
  };
};

module.exports = { matchIngredients };
