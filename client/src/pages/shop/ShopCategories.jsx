import { useEffect, useState, useCallback } from "react";
import { Plus, Layers, Search, Check, AlertCircle, X } from "lucide-react";
import api from "../../services/api";

const ShopCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3500);
  };

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/shop/categories");
      setCategories(res.data.categories || []);
    } catch {
      showMsg("Failed to load grocery categories", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return showMsg("Category name is required", "error");
    setSaving(true);
    try {
      await api.post("/shop/categories", { name, description, image });
      showMsg("New category added successfully!");
      setName("");
      setDescription("");
      setImage("");
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      showMsg(err.response?.data?.message || "Failed to create category", "error");
    } finally {
      setSaving(false);
    }
  };

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rest-menu-page">
      <div className="rest-page-header">
        <div>
          <h1><Layers size={26} style={{ color: "#00f0ff" }} /> Grocery Categories</h1>
          <p>Organize your products into aisles and departments</p>
        </div>
        <button className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Category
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
          placeholder="Search grocery categories..."
        />
        {search && <button onClick={() => setSearch("")}><X size={14} /></button>}
      </div>

      {loading ? (
        <div className="rest-loading"><div className="rest-spinner" style={{ borderTopColor: "#00f0ff" }} /><p>Loading categories...</p></div>
      ) : filtered.length === 0 ? (
        <div className="rest-empty-state">
          <Layers size={52} />
          <h3>No categories found</h3>
          <p>Add a new category like Fruits, Vegetables, Dairy, Bakery, or Spices.</p>
        </div>
      ) : (
        <div className="rest-menu-grid">
          {filtered.map(cat => (
            <div key={cat._id} className="rest-menu-card" style={{ borderColor: "rgba(0, 240, 255, 0.2)" }}>
              <div className="rest-menu-img-wrap" style={{ height: "130px" }}>
                <img
                  src={cat.image || `https://placehold.co/300x150/0f1626/00f0ff?text=${encodeURIComponent(cat.name)}`}
                  alt={cat.name}
                />
              </div>
              <div className="rest-menu-body">
                <h3>{cat.name}</h3>
                <p className="rest-menu-desc">{cat.description || "Fresh products category"}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div className="rest-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="rest-modal" onClick={e => e.stopPropagation()} style={{ borderColor: "rgba(0, 240, 255, 0.4)" }}>
            <div className="rest-modal-header">
              <h2>Add Grocery Category</h2>
              <button onClick={() => setShowModal(false)} className="rest-close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="rest-form rest-modal-form">
              <div className="rest-field">
                <label>Category Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Dairy & Eggs, Fresh Produce" required />
              </div>
              <div className="rest-field">
                <label>Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Category description..." />
              </div>
              <div className="rest-field">
                <label>Icon / Image URL</label>
                <input value={image} onChange={e => setImage(e.target.value)} placeholder="https://..." />
              </div>
              <div className="rest-modal-footer">
                <button type="button" className="rest-btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} disabled={saving}>
                  {saving ? "Saving…" : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopCategories;
