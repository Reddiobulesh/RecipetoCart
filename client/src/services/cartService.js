import api from "./api";

// Get the logged-in user's cart
export const getCart = async () => {
  const response = await api.get("/cart");
  return response.data;
};

// Add a product to the cart
export const addToCart = async (productId, quantity = 1) => {
  const response = await api.post("/cart/add", {
    productId,
    quantity,
  });

  return response.data;
};

// Add recipe ingredients to the cart
export const addRecipeToCart = async (recipeId) => {
  const response = await api.post("/cart/add-recipe", {
    recipeId,
  });

  return response.data;
};

// Update product quantity in the cart
export const updateCartItem = async (productId, quantity) => {
  const response = await api.put(`/cart/update/${productId}`, {
    quantity,
  });

  return response.data;
};

// Remove a product from the cart
export const removeCartItem = async (productId) => {
  const response = await api.delete(`/cart/remove/${productId}`);
  return response.data;
};

// Clear the entire cart
export const clearCart = async () => {
  const response = await api.delete("/cart/clear");
  return response.data;
};

const cartService = {
  getCart,
  addToCart,
  addRecipeToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};

export default cartService;
