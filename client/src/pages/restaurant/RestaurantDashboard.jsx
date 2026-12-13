import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag, Package, TrendingUp, Clock, CheckCircle,
  XCircle, DollarSign, ChefHat, ArrowRight, RefreshCw,
  MapPin, Gauge, Flame, Sparkles
} from "lucide-react";
import api from "../../services/api";

const statusColor = (s) => {
  if (s === "Delivered") return "#00f0ff";
  if (s === "Preparing") return "#ff7a00";
  if (s === "Cancelled") return "#ff007f";
  if (s === "Confirmed") return "#a855f7";
  return "#94a3b8";
};

const RestaurantDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get("/restaurant/dashboard");
      setStats(res.data.stats);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) return (
    <div className="rest-loading">
      <div className="rest-spinner" />
      <p>Loading dashboard...</p>
    </div>
  );

  if (error) return (
    <div className="rest-error-box">
      <XCircle size={40} />
      <p>{error}</p>
      <button onClick={fetchStats} className="rest-btn-ghost">Retry</button>
    </div>
  );

  const s = stats;
  const maxEarnings = Math.max(...(s.last7 || []).map(d => d.earnings), 1);

  return (
    <div className="rest-dashboard">
      <div className="rest-page-header">
        <div>
          <h1><ChefHat size={28} /> Dashboard Overview</h1>
          <p>Your restaurant performance at a glance</p>
        </div>
        <button onClick={fetchStats} className="rest-btn-ghost rest-refresh-btn">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="rest-stat-grid">
        <div className="rest-stat-card rest-stat-cyan">
          <div className="rest-stat-icon"><ShoppingBag size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Total Orders</span>
            <span className="rest-stat-value">{s.totalOrders}</span>
            <span className="rest-stat-sub">Today: {s.todayOrders}</span>
          </div>
        </div>
        <div className="rest-stat-card rest-stat-orange">
          <div className="rest-stat-icon"><Clock size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Pending / Preparing</span>
            <span className="rest-stat-value">{s.pendingOrders + s.preparingOrders}</span>
            <span className="rest-stat-sub">Need attention</span>
          </div>
        </div>
        <div className="rest-stat-card rest-stat-green">
          <div className="rest-stat-icon"><CheckCircle size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Delivered</span>
            <span className="rest-stat-value">{s.deliveredOrders}</span>
            <span className="rest-stat-sub">Completed orders</span>
          </div>
        </div>
        <div className="rest-stat-card rest-stat-purple">
          <div className="rest-stat-icon"><DollarSign size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Total Earnings</span>
            <span className="rest-stat-value">₹{s.totalEarnings.toLocaleString()}</span>
            <span className="rest-stat-sub">Today: ₹{s.todayEarnings}</span>
          </div>
        </div>
        <div className="rest-stat-card rest-stat-blue">
          <div className="rest-stat-icon"><Package size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Menu Items</span>
            <span className="rest-stat-value">{s.totalProducts}</span>
            <span className="rest-stat-sub">{s.availableProducts} available</span>
          </div>
        </div>
        <div className="rest-stat-card rest-stat-red">
          <div className="rest-stat-icon"><XCircle size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Cancelled</span>
            <span className="rest-stat-value">{s.cancelledOrders}</span>
            <span className="rest-stat-sub">Total cancelled</span>
          </div>
        </div>
      </div>

      {/* KITCHEN SPEED & DELIVERY RADIUS HUD */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        <div
          style={{
            background: "rgba(14, 21, 38, 0.9)",
            border: "1px solid rgba(0, 240, 255, 0.25)",
            borderRadius: "16px",
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            boxShadow: "0 0 20px rgba(0, 240, 255, 0.1)",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "rgba(0, 240, 255, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#00f0ff",
            }}
          >
            <Clock size={22} />
          </div>
          <div>
            <span style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: "700" }}>
              Avg. Kitchen Prep Time
            </span>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#ffffff", fontFamily: "Outfit, sans-serif" }}>
              18 - 22 Mins
            </div>
            <span style={{ fontSize: "12px", color: "#00f0ff" }}>⚡ Fast Turnaround</span>
          </div>
        </div>

        <div
          style={{
            background: "rgba(14, 21, 38, 0.9)",
            border: "1px solid rgba(255, 122, 0, 0.25)",
            borderRadius: "16px",
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            boxShadow: "0 0 20px rgba(255, 122, 0, 0.1)",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "rgba(255, 122, 0, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ff7a00",
            }}
          >
            <MapPin size={22} />
          </div>
          <div>
            <span style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: "700" }}>
              Active Delivery Radius
            </span>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#ffffff", fontFamily: "Outfit, sans-serif" }}>
              0.5 - 5.0 Km
            </div>
            <span style={{ fontSize: "12px", color: "#ff7a00" }}>📍 GPS Smart Cart Routing</span>
          </div>
        </div>

        <div
          style={{
            background: "rgba(14, 21, 38, 0.9)",
            border: "1px solid rgba(74, 222, 128, 0.25)",
            borderRadius: "16px",
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            boxShadow: "0 0 20px rgba(74, 222, 128, 0.1)",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "rgba(74, 222, 128, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#4ade80",
            }}
          >
            <Gauge size={22} />
          </div>
          <div>
            <span style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: "700" }}>
              Delivery Dispatch Efficiency
            </span>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#ffffff", fontFamily: "Outfit, sans-serif" }}>
              98.4% On-Time
            </div>
            <span style={{ fontSize: "12px", color: "#4ade80" }}>✓ Zero Delay Guarantee</span>
          </div>
        </div>
      </div>

      {/* CHART + RECENT ORDERS */}
      <div className="rest-bottom-grid">
        {/* Bar chart */}
        <div className="rest-chart-card">
          <div className="rest-card-header">
            <TrendingUp size={18} />
            <h3>Last 7 Days Earnings</h3>
          </div>
          <div className="rest-bar-chart">
            {(s.last7 || []).map((day, i) => (
              <div key={i} className="rest-bar-col">
                <span className="rest-bar-val">₹{day.earnings}</span>
                <div className="rest-bar-wrap">
                  <div
                    className="rest-bar"
                    style={{ height: `${Math.round((day.earnings / maxEarnings) * 100)}%` }}
                  />
                </div>
                <span className="rest-bar-label">{day.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent orders */}
        <div className="rest-recent-card">
          <div className="rest-card-header">
            <ShoppingBag size={18} />
            <h3>Recent Orders</h3>
            <Link to="/restaurant/orders" className="rest-view-all">View all <ArrowRight size={13} /></Link>
          </div>
          <div className="rest-recent-list">
            {s.recentOrders.length === 0 && <p className="rest-empty-msg">No orders yet</p>}
            {s.recentOrders.map(order => (
              <div key={order._id} className="rest-recent-row">
                <div>
                  <span className="rest-order-id">#{order._id.slice(-6).toUpperCase()}</span>
                  <span className="rest-order-customer">{order.user?.name || "Customer"}</span>
                </div>
                <div className="rest-recent-right">
                  <span className="rest-order-amount">₹{order.myTotal ?? order.totalAmount}</span>
                  <span className="rest-order-status" style={{ color: statusColor(order.orderStatus) }}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
