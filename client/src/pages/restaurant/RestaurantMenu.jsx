import { useEffect, useState, useCallback } from "react";
import {
  Plus, Pencil, Trash2, ToggleLeft, ToggleRight,
  Search, Package, X, Check, AlertCircle
} from "lucide-react";
import api from "../../services/api";

const UNITS = ["piece", "kg", "gram", "litre", "ml", "pack"];
const EMPTY_FORM = {
  name: "", description: "", price: "", discountPrice: "",
  category: "", image: "", unit: "piece", stock: "", isAvailable: true
};

const RestaurantMenu = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [deletingId, setDeletingId] = useState(null);

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3500);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/restaurant/products"),
        api.get("/restaurant/categories"),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch {
      showMsg("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openAdd = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name || "",
      description: p.description || "",
      price: p.price || "",
      discountPrice: p.discountPrice || "",
      category: p.category?._id || p.category || "",
      image: p.image || "",
      unit: p.unit || "piece",
      stock: p.stock || "",
      isAvailable: p.isAvailable !== false,
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      return showMsg("Name, price, and category are required", "error");
    }
    setSaving(true);
    try {
      if (editProduct) {
        await api.put(`/restaurant/products/${editProduct._id}`, form);
        showMsg("Product updated successfully!");
      } else {
        await api.post("/restaurant/products", form);
        showMsg("Product added to menu!");
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      showMsg(err.response?.data?.message || "Failed to save product", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product from your menu?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/restaurant/products/${id}`);
      showMsg("Product removed from menu");
      setProducts(ps => ps.filter(p => p._id !== id));
    } catch (err) {
      showMsg(err.response?.data?.message || "Delete failed", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (p) => {
    try {
      const res = await api.patch(`/restaurant/products/${p._id}/toggle`);
      setProducts(ps => ps.map(item =>
        item._id === p._id ? { ...item, isAvailable: res.data.isAvailable } : item
      ));
      showMsg(`${p.name} marked as ${res.data.isAvailable ? "available" : "unavailable"}`);
    } catch {
      showMsg("Failed to update availability", "error");
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rest-menu-page">
      <div className="rest-page-header">
        <div>
          <h1><Package size={26} /> Menu Management</h1>
          <p>Add, edit, and manage your restaurant's food items</p>
        </div>
        <button className="rest-btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add New Item
        </button>
      </div>

      {message.text && (
        <div className={`rest-alert ${message.type === "error" ? "rest-alert-error" : "rest-alert-success"}`}>
          {message.type === "error" ? <AlertCircle size={16} /> : <Check size={16} />}
          {message.text}
        </div>
      )}

      {/* Search */}
      <div className="rest-search-bar">
        <Search size={16} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search menu items..."
        />
        {search && <button onClick={() => setSearch("")}><X size={14} /></button>}
      </div>

      {loading ? (
        <div className="rest-loading"><div className="rest-spinner" /><p>Loading menu...</p></div>
      ) : filtered.length === 0 ? (
        <div className="rest-empty-state">
          <Package size={52} />
          <h3>No products yet</h3>
          <p>Start building your menu by adding your first item.</p>
          <button className="rest-btn-primary" onClick={openAdd}><Plus size={16} /> Add First Item</button>
        </div>
      ) : (
        <div className="rest-menu-grid">
          {filtered.map(p => (
            <div key={p._id} className={`rest-menu-card ${!p.isAvailable ? "rest-unavailable" : ""}`}>
              <div className="rest-menu-img-wrap">
                <img
                  src={p.image || `https://placehold.co/300x200/0f1626/00f0ff?text=${encodeURIComponent(p.name)}`}
                  alt={p.name}
                />
                <span className={`rest-avail-badge ${p.isAvailable ? "rest-badge-on" : "rest-badge-off"}`}>
                  {p.isAvailable ? "● Available" : "● Unavailable"}
                </span>
              </div>
              <div className="rest-menu-body">
                <h3>{p.name}</h3>
                <span className="rest-menu-cat">{p.category?.name || "—"}</span>
                <p className="rest-menu-desc">{p.description || "No description"}</p>
                <div className="rest-menu-prices">
                  {p.discountPrice ? (
                    <>
                      <span className="rest-price-sale">₹{p.discountPrice}</span>
                      <span className="rest-price-orig">₹{p.price}</span>
                    </>
                  ) : (
                    <span className="rest-price-sale">₹{p.price}</span>
                  )}
                  <span className="rest-menu-unit">/{p.unit}</span>
                </div>
                <div className="rest-menu-stock">Stock: <strong>{p.stock}</strong></div>
              </div>
              <div className="rest-menu-actions">
                <button className="rest-action-btn rest-edit-btn" onClick={() => openEdit(p)} title="Edit">
                  <Pencil size={15} />
                </button>
                <button
                  className="rest-action-btn rest-toggle-btn"
                  onClick={() => handleToggle(p)}
                  title={p.isAvailable ? "Mark unavailable" : "Mark available"}
                >
                  {p.isAvailable ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                </button>
                <button
                  className="rest-action-btn rest-del-btn"
                  onClick={() => handleDelete(p._id)}
                  disabled={deletingId === p._id}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="rest-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="rest-modal" onClick={e => e.stopPropagation()}>
            <div className="rest-modal-header">
              <h2>{editProduct ? "Edit Product" : "Add New Menu Item"}</h2>
              <button onClick={() => setShowModal(false)} className="rest-close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="rest-form rest-modal-form">
              <div className="rest-form-row">
                <div className="rest-field">
                  <label>Product Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Spicy Ramen Bowl" required />
                </div>
                <div className="rest-field">
                  <label>Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} required>
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="rest-field">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={2} placeholder="Describe your dish..." />
              </div>
              <div className="rest-form-row">
                <div className="rest-field">
                  <label>Price (₹) *</label>
                  <input name="price" type="number" min="0" value={form.price} onChange={handleChange} placeholder="299" required />
                </div>
                <div className="rest-field">
                  <label>Discount Price (₹)</label>
                  <input name="discountPrice" type="number" min="0" value={form.discountPrice} onChange={handleChange} placeholder="249 (optional)" />
                </div>
              </div>
              <div className="rest-form-row">
                <div className="rest-field">
                  <label>Unit</label>
                  <select name="unit" value={form.unit} onChange={handleChange}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="rest-field">
                  <label>Stock Quantity</label>
                  <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} placeholder="50" />
                </div>
              </div>
              <div className="rest-field">
                <label>Image URL</label>
                <input name="image" value={form.image} onChange={handleChange} placeholder="https://..." />
              </div>
              <div className="rest-field rest-checkbox-field">
                <label>
                  <input name="isAvailable" type="checkbox" checked={form.isAvailable} onChange={handleChange} />
                  <span>Available for ordering</span>
                </label>
              </div>
              <div className="rest-modal-footer">
                <button type="button" className="rest-btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="rest-btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editProduct ? "Update Product" : "Add to Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenu;
