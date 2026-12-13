import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBasket, Package, TrendingUp, Clock, CheckCircle,
  XCircle, DollarSign, Layers, ArrowRight, RefreshCw, AlertTriangle
} from "lucide-react";
import api from "../../services/api";

const statusColor = (s) => {
  if (s === "Delivered") return "#00f0ff";
  if (s === "Preparing") return "#ff7a00";
  if (s === "Cancelled") return "#ff007f";
  if (s === "Confirmed") return "#a855f7";
  return "#94a3b8";
};

const ShopDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get("/shop/dashboard");
      setStats(res.data.stats);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) return (
    <div className="rest-loading">
      <div className="rest-spinner" style={{ borderTopColor: "#00f0ff" }} />
      <p>Loading shop metrics & inventory data...</p>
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
  const maxSales = Math.max(...(s.last7 || []).map(d => d.sales), 1);

  return (
    <div className="rest-dashboard">
      <div className="rest-page-header">
        <div>
          <h1><ShoppingBasket size={28} style={{ color: "#00f0ff" }} /> Grocery Store Analytics & Sales</h1>
          <p>Real-time inventory levels, orders, and sales performance</p>
        </div>
        <button onClick={fetchStats} className="rest-btn-ghost rest-refresh-btn">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="rest-stat-grid">
        <div className="rest-stat-card rest-stat-cyan">
          <div className="rest-stat-icon"><DollarSign size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Total Revenue</span>
            <span className="rest-stat-value">₹{s.totalSales.toLocaleString()}</span>
            <span className="rest-stat-sub">Today: ₹{s.todaySales.toLocaleString()}</span>
          </div>
        </div>

        <div className="rest-stat-card rest-stat-blue">
          <div className="rest-stat-icon"><Package size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Total Inventory</span>
            <span className="rest-stat-value">{s.totalProducts} Items</span>
            <span className="rest-stat-sub">Valuation: ₹{s.totalInventoryValue.toLocaleString()}</span>
          </div>
        </div>

        <div className="rest-stat-card rest-stat-green">
          <div className="rest-stat-icon"><CheckCircle size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Completed Deliveries</span>
            <span className="rest-stat-value">{s.deliveredOrders}</span>
            <span className="rest-stat-sub">Total customer orders</span>
          </div>
        </div>

        <div className="rest-stat-card rest-stat-orange">
          <div className="rest-stat-icon"><Clock size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Pending / In-Process</span>
            <span className="rest-stat-value">{s.pendingOrders + s.processingOrders}</span>
            <span className="rest-stat-sub">Ready to pack & dispatch</span>
          </div>
        </div>

        <div className="rest-stat-card" style={{ borderColor: "rgba(234, 179, 8, 0.35)" }}>
          <div className="rest-stat-icon" style={{ background: "rgba(234, 179, 8, 0.15)", color: "#eab308" }}><AlertTriangle size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Low / Out of Stock</span>
            <span className="rest-stat-value">{s.lowStockProducts + s.outOfStockProducts} Items</span>
            <span className="rest-stat-sub">{s.outOfStockProducts} completely out</span>
          </div>
        </div>

        <div className="rest-stat-card rest-stat-red">
          <div className="rest-stat-icon"><XCircle size={22} /></div>
          <div className="rest-stat-info">
            <span className="rest-stat-label">Cancelled Orders</span>
            <span className="rest-stat-value">{s.cancelledOrders}</span>
            <span className="rest-stat-sub">Refunded/Rejected</span>
          </div>
        </div>
      </div>

      {/* CHART + RECENT ORDERS */}
      <div className="rest-bottom-grid">
        {/* Bar chart */}
        <div className="rest-chart-card" style={{ borderColor: "rgba(0, 240, 255, 0.25)" }}>
          <div className="rest-card-header" style={{ color: "#00f0ff" }}>
            <TrendingUp size={18} />
            <h3>7-Day Sales Trend</h3>
          </div>
          <div className="rest-bar-chart">
            {(s.last7 || []).map((day, i) => (
              <div key={i} className="rest-bar-col">
                <span className="rest-bar-val">₹{day.sales}</span>
                <div className="rest-bar-wrap">
                  <div
                    className="rest-bar"
                    style={{
                      height: `${Math.round((day.sales / maxSales) * 100)}%`,
                      background: "linear-gradient(180deg, #00f0ff, #0077ff)",
                      boxShadow: "0 0 10px rgba(0, 240, 255, 0.5)"
                    }}
                  />
                </div>
                <span className="rest-bar-label">{day.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent orders */}
        <div className="rest-recent-card" style={{ borderColor: "rgba(0, 240, 255, 0.25)" }}>
          <div className="rest-card-header" style={{ color: "#00f0ff" }}>
            <ShoppingBasket size={18} />
            <h3>Recent Customer Orders</h3>
            <Link to="/shop/orders" className="rest-view-all">View all <ArrowRight size={13} /></Link>
          </div>
          <div className="rest-recent-list">
            {s.recentOrders.length === 0 && <p className="rest-empty-msg">No customer orders yet</p>}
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

export default ShopDashboard;
