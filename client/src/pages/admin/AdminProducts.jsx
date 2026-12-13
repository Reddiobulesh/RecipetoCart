import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, X, Package, RotateCcw } from "lucide-react";

import api from "../../services/api";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  discountPrice: "",
  category: "",
  image: "",
  unit: "kg",
  stock: "",
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, categoryResponse] = await Promise.all([
        api.get("/products?includeUnavailable=true"),
        api.get("/categories"),
      ]);

      setProducts(productResponse.data.products || []);
      setCategories(categoryResponse.data.categories || []);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      discountPrice: product.discountPrice ?? "",
      category: product.category?._id || product.category || "",
      image: product.image || "",
      unit: product.unit || "kg",
      stock: product.stock ?? "",
    });

    setError("");
    setModalOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const productData = {
        ...form,
        price: Number(form.price),
        discountPrice:
          form.discountPrice === "" ? null : Number(form.discountPrice),
        stock: Number(form.stock),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, productData);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", productData);
        setMessage("Product created successfully.");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchData();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this product from store listings?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await api.delete(`/products/${productId}`);
      setMessage("Product marked unavailable.");
      await fetchData();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete product.");
    }
  };

  const handleRestore = async (productId) => {
    try {
      setError("");
      setMessage("");
      await api.put(`/products/${productId}`, { isAvailable: true });
      setMessage("Product restored to store listings.");
      await fetchData();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to restore product.");
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
          ? product.isAvailable
          : !product.isAvailable;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="admin-products-page">
      <div className="admin-page-heading animate-fade-up">
        <div>
          <span className="section-tag">INVENTORY MANAGEMENT</span>
          <h1>Products</h1>
          <p>Manage your store products and inventory.</p>
        </div>

        <button type="button" className="admin-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {message && (
        <div className="inventory-success-message">{message}</div>
      )}
      {error && <div className="admin-error-message">{error}</div>}

      <div className="admin-products-toolbar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="admin-toolbar-right">
          <select
            className="admin-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter products by availability"
          >
            <option value="all">All Products</option>
            <option value="active">Available Only</option>
            <option value="inactive">Hidden / Removed</option>
          </select>

          <span className="admin-product-count">
            {filteredProducts.length} Products
          </span>
        </div>
      </div>

      {loading ? (
        <p className="admin-loading">Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <div className="admin-no-products">
          <Package size={45} />
          <h3>No products found</h3>
          <p>Add a product to get started.</p>
        </div>
      ) : (
        <div className="admin-products-table-card animate-fade-up">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="admin-product-cell">
                        {product.image ? (
                          <img src={product.image} alt={product.name} />
                        ) : (
                          <div className="admin-product-placeholder">
                            <Package size={20} />
                          </div>
                        )}

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.category?.name || "Uncategorized"}</td>

                    <td>₹{product.discountPrice ?? product.price}</td>

                    <td>
                      <span
                        className={
                          product.stock <= 5
                            ? "admin-stock-low"
                            : "admin-stock-normal"
                        }
                      >
                        {product.stock} {product.unit}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          product.isAvailable
                            ? "admin-stock-normal"
                            : "admin-stock-low"
                        }
                      >
                        {product.isAvailable ? "Active" : "Hidden"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          type="button"
                          className="admin-edit-btn"
                          title="Edit product"
                          onClick={() => openEditModal(product)}
                        >
                          <Edit size={16} />
                        </button>

                        {product.isAvailable ? (
                          <button
                            type="button"
                            className="admin-delete-btn"
                            title="Hide product"
                            onClick={() => handleDelete(product._id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admin-restore-btn"
                            title="Restore product"
                            onClick={() => handleRestore(product._id)}
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="admin-modal-overlay"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="admin-product-modal animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                <div className="admin-form-field full">
                  <label>Product Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter product name"
                  />
                </div>

                <div className="admin-form-field full">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Enter product description"
                  />
                </div>

                <div className="admin-form-field">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="admin-form-field">
                  <label>Discount Price (₹)</label>
                  <input
                    type="number"
                    name="discountPrice"
                    value={form.discountPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="admin-form-field">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>

                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-field">
                  <label>Unit *</label>
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    required
                  >
                    <option value="kg">Kilogram</option>
                    <option value="gram">Gram</option>
                    <option value="litre">Litre</option>
                    <option value="ml">Millilitre</option>
                    <option value="piece">Piece</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>

                <div className="admin-form-field">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    required
                  />
                </div>

                <div className="admin-form-field full">
                  <label>Product Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/product.jpg"
                  />
                </div>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
