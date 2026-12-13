import api from "./api";

// Get all available products
export const getProducts = async (params = {}) => {
  const response = await api.get("/products", { params });
  return response.data;
};

// Get a single product by ID
export const getProductById = async (productId) => {
  const response = await api.get(`/products/${productId}`);
  return response.data;
};

// Search products
export const searchProducts = async (searchTerm) => {
  const response = await api.get("/products", {
    params: { search: searchTerm },
  });
  return response.data;
};

// Get products by category
export const getProductsByCategory = async (categoryId) => {
  const response = await api.get("/products", {
    params: { category: categoryId },
  });
  return response.data;
};

// Add a new product (Admin)
export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

// Update an existing product (Admin)
export const updateProduct = async (productId, productData) => {
  const response = await api.put(`/products/${productId}`, productData);
  return response.data;
};

// Delete a product (Admin)
export const deleteProduct = async (productId) => {
  const response = await api.delete(`/products/${productId}`);
  return response.data;
};

// Get products with low stock (Admin)
export const getLowStockProducts = async () => {
  const response = await api.get("/products", {
    params: { lowStock: true },
  });
  return response.data;
};

const productService = {
  getProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
};

export default productService;
