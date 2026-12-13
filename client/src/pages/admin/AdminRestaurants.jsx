import { useEffect, useState, useCallback } from "react";
import { UtensilsCrossed, Search, MapPin, Phone, Mail, ToggleLeft, ToggleRight, Package, RefreshCw } from "lucide-react";
import api from "../../services/api";

const AdminRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const showMsg = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3500);
  };

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/restaurants");
      setRestaurants(res.data.restaurants || []);
    } catch {
      showMsg("Failed to load restaurants list.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const toggleStatus = async (id, currentActive) => {
    try {
      await api.put(`/admin/partners/${id}/status`);
      setRestaurants((prev) =>
        prev.map((r) => (r._id === id ? { ...r, isActive: !currentActive } : r))
      );
      showMsg(`Restaurant account ${!currentActive ? "activated" : "deactivated"} successfully.`);
    } catch {
      showMsg("Failed to update restaurant status.");
    }
  };

  const filtered = restaurants.filter(
    (r) =>
      r.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.restaurantName?.toLowerCase().includes(search.toLowerCase()) ||
      r.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px", marginBottom: "24px" }}>
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: "10px", color: "#ff7a00" }}>
            <UtensilsCrossed size={28} /> Restaurant Partners HUD
          </h1>
          <p style={{ color: "#94a3b8" }}>Monitor all registered restaurant food vendors and their live menu items</p>
        </div>
        <button className="rest-btn-ghost" onClick={fetchRestaurants}>
          <RefreshCw size={15} /> Refresh List
        </button>
      </div>

      {message && <div className="rest-alert rest-alert-success">{message}</div>}

      <div className="rest-search-bar" style={{ maxWidth: "450px", marginBottom: "20px" }}>
        <Search size={16} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants by brand, owner, or email..."
        />
      </div>

      {loading ? (
        <div className="rest-loading">
          <div className="rest-spinner" style={{ borderTopColor: "#ff7a00" }} />
          <p>Loading restaurant partners...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rest-empty-state">
          <UtensilsCrossed size={48} />
          <h3>No restaurants found</h3>
          <p>Restaurants registering via the Restaurant Portal will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "20px" }}>
          {filtered.map((r) => (
            <div
              key={r._id}
              style={{
                background: "rgba(14, 21, 38, 0.9)",
                border: "1px solid rgba(255, 122, 0, 0.25)",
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
                    {r.restaurantName || "Unnamed Restaurant"}
                  </h3>
                  <span style={{ fontSize: "13px", color: "#ff7a00", fontWeight: "600" }}>
                    Owner: {r.name}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    background: r.isActive ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)",
                    color: r.isActive ? "#4ade80" : "#fca5a5",
                    border: `1px solid ${r.isActive ? "rgba(34, 197, 94, 0.4)" : "rgba(239, 68, 68, 0.4)"}`,
                  }}
                >
                  {r.isActive ? "Active" : "Disabled"}
                </span>
              </div>

              <div style={{ fontSize: "13px", color: "#94a3b8", display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Mail size={14} color="#00f0ff" /> {r.email}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Phone size={14} color="#00f0ff" /> {r.phone || "Not provided"}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <MapPin size={14} color="#00f0ff" /> {r.restaurantAddress || "No address specified"}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "8px", color: "#ff7a00" }}>
                  <Package size={14} /> <strong>{r.itemCount || 0}</strong> Menu Items Listed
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
                  Partner since: {new Date(r.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => toggleStatus(r._id, r.isActive)}
                  style={{
                    background: "none",
                    border: "none",
                    color: r.isActive ? "#4ade80" : "#94a3b8",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  {r.isActive ? <ToggleRight size={22} color="#4ade80" /> : <ToggleLeft size={22} />}
                  {r.isActive ? "Enabled" : "Disabled"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRestaurants;
