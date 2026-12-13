import { useEffect, useState, useCallback } from "react";
import { ShoppingBasket, Search, MapPin, Phone, Mail, ToggleLeft, ToggleRight, Package, RefreshCw } from "lucide-react";
import api from "../../services/api";

const AdminShops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const showMsg = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3500);
  };

  const fetchShops = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/shops");
      setShops(res.data.shops || []);
    } catch {
      showMsg("Failed to load grocery shops list.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  const toggleStatus = async (id, currentActive) => {
    try {
      await api.put(`/admin/partners/${id}/status`);
      setShops((prev) =>
        prev.map((s) => (s._id === id ? { ...s, isActive: !currentActive } : s))
      );
      showMsg(`Grocery shop ${!currentActive ? "activated" : "deactivated"} successfully.`);
    } catch {
      showMsg("Failed to update grocery shop status.");
    }
  };

  const filtered = shops.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.shopName?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px", marginBottom: "24px" }}>
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: "10px", color: "#00f0ff" }}>
            <ShoppingBasket size={28} /> Grocery Shop Partners HUD
          </h1>
          <p style={{ color: "#94a3b8" }}>Monitor all registered grocery stores and their inventory stock levels</p>
        </div>
        <button className="rest-btn-ghost" onClick={fetchShops}>
          <RefreshCw size={15} /> Refresh List
        </button>
      </div>

      {message && <div className="rest-alert rest-alert-success">{message}</div>}

      <div className="rest-search-bar" style={{ maxWidth: "450px", marginBottom: "20px" }}>
        <Search size={16} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search grocery stores by name, owner, or email..."
        />
      </div>

      {loading ? (
        <div className="rest-loading">
          <div className="rest-spinner" style={{ borderTopColor: "#00f0ff" }} />
          <p>Loading grocery store partners...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rest-empty-state">
          <ShoppingBasket size={48} />
          <h3>No grocery shops found</h3>
          <p>Stores registered via the Grocery Shop Portal will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "20px" }}>
          {filtered.map((s) => (
            <div
              key={s._id}
              style={{
                background: "rgba(14, 21, 38, 0.9)",
                border: "1px solid rgba(0, 240, 255, 0.25)",
                borderRadius: "16px",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ fontSize: "17px", color: "#ffffff", margin: "0 0 4px" }}>
                    {s.shopName || "Unnamed Grocery Shop"}
                  </h3>
                  <span style={{ fontSize: "13px", color: "#00f0ff", fontWeight: "600" }}>
                    Owner: {s.name}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    background: s.isActive ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)",
                    color: s.isActive ? "#4ade80" : "#fca5a5",
                    border: `1px solid ${s.isActive ? "rgba(34, 197, 94, 0.4)" : "rgba(239, 68, 68, 0.4)"}`,
                  }}
                >
                  {s.isActive ? "Active" : "Disabled"}
                </span>
              </div>

              <div style={{ fontSize: "13px", color: "#94a3b8", display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Mail size={14} color="#ff7a00" /> {s.email}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Phone size={14} color="#ff7a00" /> {s.phone || "Not provided"}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <MapPin size={14} color="#ff7a00" /> {s.shopAddress || "No store address specified"}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "8px", color: "#00f0ff" }}>
                  <Package size={14} /> <strong>{s.productCount || 0}</strong> Grocery Products Stocked
                </span>
              </div>

              <div
                style={{
                  borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                  paddingTop: "12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  Partner since: {new Date(s.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => toggleStatus(s._id, s.isActive)}
                  style={{
                    background: "none",
                    border: "none",
                    color: s.isActive ? "#4ade80" : "#94a3b8",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  {s.isActive ? <ToggleRight size={22} color="#4ade80" /> : <ToggleLeft size={22} />}
                  {s.isActive ? "Enabled" : "Disabled"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminShops;
