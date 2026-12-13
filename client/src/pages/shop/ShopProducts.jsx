import { useEffect, useState, useCallback } from "react";
import {
  Plus, Pencil, Trash2, ToggleLeft, ToggleRight,
  Search, Package, X, Check, AlertCircle, AlertTriangle
} from "lucide-react";
import api from "../../services/api";

const UNITS = ["kg", "gram", "litre", "ml", "piece", "pack"];
const EMPTY_FORM = {
  name: "", description: "", price: "", discountPrice: "",
  category: "", image: "", unit: "kg", stock: "", isAvailable: true
};

const ShopProducts = () => {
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
        api.get("/shop/products"),
        api.get("/shop/categories"),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch {
      showMsg("Failed to load shop grocery products", "error");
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
      unit: p.unit || "kg",
      stock: p.stock ?? "",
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
        await api.put(`/shop/products/${editProduct._id}`, form);
        showMsg("Grocery product updated successfully!");
      } else {
        await api.post("/shop/products", form);
        showMsg("Grocery product added to shop inventory!");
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
    if (!window.confirm("Remove this grocery product from inventory?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/shop/products/${id}`);
      showMsg("Product removed from shop catalog");
      setProducts(ps => ps.filter(p => p._id !== id));
    } catch (err) {
      showMsg(err.response?.data?.message || "Delete failed", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (p) => {
    try {
      const res = await api.patch(`/shop/products/${p._id}/toggle`);
      setProducts(ps => ps.map(item =>
        item._id === p._id ? { ...item, isAvailable: res.data.isAvailable } : item
      ));
      showMsg(`${p.name} is now ${res.data.isAvailable ? "Available" : "Marked Out of Stock"}`);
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
          <h1><Package size={26} style={{ color: "#00f0ff" }} /> Grocery Products & Stock</h1>
          <p>Add products, set discounts, update inventory and toggle availability</p>
        </div>
        <button className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} onClick={openAdd}>
          <Plus size={16} /> Add Grocery Item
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
          placeholder="Search groceries by name or category..."
        />
        {search && <button onClick={() => setSearch("")}><X size={14} /></button>}
      </div>

      {loading ? (
        <div className="rest-loading"><div className="rest-spinner" style={{ borderTopColor: "#00f0ff" }} /><p>Loading inventory...</p></div>
      ) : filtered.length === 0 ? (
        <div className="rest-empty-state">
          <Package size={52} />
          <h3>No grocery products found</h3>
          <p>Add your first grocery product to begin receiving customer orders.</p>
          <button className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} onClick={openAdd}><Plus size={16} /> Add Product</button>
        </div>
      ) : (
        <div className="rest-menu-grid">
          {filtered.map(p => {
            const isLowStock = p.stock <= 5 && p.stock > 0;
            const isNoStock = p.stock <= 0;

            return (
              <div key={p._id} className={`rest-menu-card ${!p.isAvailable || isNoStock ? "rest-unavailable" : ""}`} style={{ borderColor: "rgba(0, 240, 255, 0.2)" }}>
                <div className="rest-menu-img-wrap">
                  <img
                    src={p.image || `https://placehold.co/300x200/0f1626/00f0ff?text=${encodeURIComponent(p.name)}`}
                    alt={p.name}
                  />
                  <span className={`rest-avail-badge ${p.isAvailable && !isNoStock ? "rest-badge-on" : "rest-badge-off"}`}>
                    {p.isAvailable && !isNoStock ? "● Available" : isNoStock ? "● Out of Stock" : "● Hidden"}
                  </span>
                </div>
                <div className="rest-menu-body">
                  <h3>{p.name}</h3>
                  <span className="rest-menu-cat" style={{ color: "#00f0ff" }}>{p.category?.name || "Grocery"}</span>
                  <p className="rest-menu-desc">{p.description || "Farm-fresh quality ingredients"}</p>
                  
                  <div className="rest-menu-prices">
                    {p.discountPrice ? (
                      <>
                        <span className="rest-price-sale" style={{ color: "#00f0ff" }}>₹{p.discountPrice}</span>
                        <span className="rest-price-orig">₹{p.price}</span>
                        <span style={{ fontSize: "11px", color: "#4ade80", fontWeight: 700 }}>
                          ({Math.round(((p.price - p.discountPrice) / p.price) * 100)}% off)
                        </span>
                      </>
                    ) : (
                      <span className="rest-price-sale" style={{ color: "#00f0ff" }}>₹{p.price}</span>
                    )}
                    <span className="rest-menu-unit">/{p.unit}</span>
                  </div>

                  <div className="rest-menu-stock" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {isLowStock && <AlertTriangle size={14} color="#eab308" />}
                    Stock: <strong style={{ color: isNoStock ? "#fca5a5" : isLowStock ? "#eab308" : "#cbd5e1" }}>
                      {p.stock} {p.unit}
                    </strong>
                  </div>
                </div>
                <div className="rest-menu-actions">
                  <button className="rest-action-btn rest-edit-btn" onClick={() => openEdit(p)} title="Edit details & price">
                    <Pencil size={15} />
                  </button>
                  <button
                    className="rest-action-btn rest-toggle-btn"
                    onClick={() => handleToggle(p)}
                    title={p.isAvailable ? "Set out of stock" : "Set available"}
                  >
                    {p.isAvailable ? <ToggleRight size={18} color="#00f0ff" /> : <ToggleLeft size={18} />}
                  </button>
                  <button
                    className="rest-action-btn rest-del-btn"
                    onClick={() => handleDelete(p._id)}
                    disabled={deletingId === p._id}
                    title="Delete product"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="rest-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="rest-modal" onClick={e => e.stopPropagation()} style={{ borderColor: "rgba(0, 240, 255, 0.4)" }}>
            <div className="rest-modal-header">
              <h2>{editProduct ? "Edit Grocery Product" : "Add Grocery Product"}</h2>
              <button onClick={() => setShowModal(false)} className="rest-close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="rest-form rest-modal-form">
              <div className="rest-form-row">
                <div className="rest-field">
                  <label>Product / Item Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Organic Basmati Rice" required />
                </div>
                <div className="rest-field">
                  <label>Grocery Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} required>
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="rest-field">
                <label>Description / Features</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={2} placeholder="Product details, origin, brand..." />
              </div>
              <div className="rest-form-row">
                <div className="rest-field">
                  <label>Regular Price (₹) *</label>
                  <input name="price" type="number" min="0" value={form.price} onChange={handleChange} placeholder="120" required />
                </div>
                <div className="rest-field">
                  <label>Discounted Price (₹)</label>
                  <input name="discountPrice" type="number" min="0" value={form.discountPrice} onChange={handleChange} placeholder="99 (optional)" />
                </div>
              </div>
              <div className="rest-form-row">
                <div className="rest-field">
                  <label>Measuring Unit</label>
                  <select name="unit" value={form.unit} onChange={handleChange}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="rest-field">
                  <label>Inventory Stock Units</label>
                  <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} placeholder="100" />
                </div>
              </div>
              <div className="rest-field">
                <label>Product Image Link (URL)</label>
                <input name="image" value={form.image} onChange={handleChange} placeholder="https://..." />
              </div>
              <div className="rest-field rest-checkbox-field">
                <label>
                  <input name="isAvailable" type="checkbox" checked={form.isAvailable} onChange={handleChange} />
                  <span>Product is actively in stock & available to customers</span>
                </label>
              </div>
              <div className="rest-modal-footer">
                <button type="button" className="rest-btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} disabled={saving}>
                  {saving ? "Saving…" : editProduct ? "Save Changes" : "Add to Inventory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopProducts;
