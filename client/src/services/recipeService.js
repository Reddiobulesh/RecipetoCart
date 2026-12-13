import api from "./api";

// Get all recipes saved by the logged-in user
export const getMyRecipes = async () => {
  const response = await api.get("/recipes/my-recipes");
  return response.data;
};

// Generate an AI recipe
export const generateAIRecipe = async (recipeData) => {
  const response = await api.post("/recipes/generate", recipeData);
  return response.data;
};

// Get a recipe by ID
export const getRecipeById = async (recipeId) => {
  const response = await api.get("/recipes/my-recipes");
  const recipes = response.data.recipes || [];

  const recipe = recipes.find((item) => item._id === recipeId);

  if (!recipe) {
    throw new Error("Recipe not found");
  }

  return recipe;
};

// Check ingredient availability for a recipe
export const matchRecipeIngredients = async (recipeId) => {
  const response = await api.get(`/ingredients/match/${recipeId}`);
  return response.data;
};

// Add recipe ingredients to the cart
export const addRecipeToCart = async (recipeId) => {
  const response = await api.post("/cart/add-recipe", {
    recipeId,
  });

  return response.data;
};

const recipeService = {
  getMyRecipes,
  generateAIRecipe,
  getRecipeById,
  matchRecipeIngredients,
  addRecipeToCart,
};

export default recipeService;
