import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, X, Tags, RotateCcw } from "lucide-react";
import api from "../../services/api";

const emptyForm = {
  name: "",
  description: "",
  image: "",
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories?includeInactive=true");
      setCategories(response.data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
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

      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        setMessage("Category updated successfully.");
      } else {
        await api.post("/categories", form);
        setMessage("Category created successfully.");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (categoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this category?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await api.delete(`/categories/${categoryId}`);
      setMessage("Category deactivated.");
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete category.");
    }
  };

  const handleReactivate = async (categoryId) => {
    try {
      setError("");
      setMessage("");
      await api.put(`/categories/${categoryId}`, { isActive: true });
      setMessage("Category reactivated.");
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reactivate category.");
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="admin-products-page">
      <div className="admin-page-heading animate-fade-up">
        <div>
          <span className="section-tag">STORE MANAGEMENT</span>
          <h1>Categories</h1>
          <p>Organize your products into categories.</p>
        </div>

        <button type="button" className="admin-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {message && <div className="inventory-success-message">{message}</div>}
      {error && <div className="admin-error-message">{error}</div>}

      <div className="admin-products-toolbar">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <span className="admin-product-count">
          {filteredCategories.length} Categories
        </span>
      </div>

      {loading ? (
        <p className="admin-loading">Loading categories...</p>
      ) : filteredCategories.length === 0 ? (
        <div className="admin-no-products">
          <Tags size={45} />
          <h3>No categories found</h3>
          <p>Create your first category.</p>
        </div>
      ) : (
        <div className="admin-products-table-card animate-fade-up">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <div className="admin-product-cell">
                        {category.image ? (
                          <img src={category.image} alt={category.name} />
                        ) : (
                          <div className="admin-product-placeholder">
                            <Tags size={20} />
                          </div>
                        )}
                        <strong>{category.name}</strong>
                      </div>
                    </td>

                    <td>{category.description || "—"}</td>

                    <td>
                      <span
                        className={
                          category.isActive
                            ? "admin-stock-normal"
                            : "admin-stock-low"
                        }
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          type="button"
                          className="admin-edit-btn"
                          title="Edit category"
                          onClick={() => openEditModal(category)}
                        >
                          <Edit size={16} />
                        </button>

                        {category.isActive ? (
                          <button
                            type="button"
                            className="admin-delete-btn"
                            title="Deactivate category"
                            onClick={() => handleDelete(category._id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admin-restore-btn"
                            title="Reactivate category"
                            onClick={() => handleReactivate(category._id)}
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
              <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>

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
                  <label>Category Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Example: Vegetables"
                    required
                  />
                </div>

                <div className="admin-form-field full">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe this category"
                  />
                </div>

                <div className="admin-form-field full">
                  <label>Category Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/category.jpg"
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
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
