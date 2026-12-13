import { useEffect, useState, useCallback } from "react";
import {
  ShoppingBag, ChevronDown, Clock, CheckCircle,
  XCircle, Truck, ChefHat, Bell, RefreshCw, Eye
} from "lucide-react";
import api from "../../services/api";

const STATUS_OPTIONS = ["All", "Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

const STATUS_NEXT = {
  Placed: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Out for Delivery", "Cancelled"],
  "Out for Delivery": ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

const statusColors = {
  Placed: { bg: "rgba(255,122,0,0.15)", color: "#ff7a00", border: "rgba(255,122,0,0.4)" },
  Confirmed: { bg: "rgba(168,85,247,0.15)", color: "#a855f7", border: "rgba(168,85,247,0.4)" },
  Preparing: { bg: "rgba(0,240,255,0.1)", color: "#00f0ff", border: "rgba(0,240,255,0.3)" },
  "Out for Delivery": { bg: "rgba(59,130,246,0.15)", color: "#60a5fa", border: "rgba(59,130,246,0.4)" },
  Delivered: { bg: "rgba(34,197,94,0.1)", color: "#4ade80", border: "rgba(34,197,94,0.3)" },
  Cancelled: { bg: "rgba(255,0,127,0.1)", color: "#ff007f", border: "rgba(255,0,127,0.3)" },
};

const StatusBadge = ({ status }) => {
  const s = statusColors[status] || {};
  return (
    <span className="rest-order-badge" style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {status}
    </span>
  );
};

const RestaurantOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const [expandedId, setExpandedId] = useState(null);
  const [updating, setUpdating] = useState("");
  const [message, setMessage] = useState("");
  const [newOrderIds, setNewOrderIds] = useState(new Set());
  const [lastCount, setLastCount] = useState(0);

  const showMsg = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get(`/restaurant/orders?status=${filterStatus}&limit=50`);
      const fetched = res.data.orders || [];
      // Detect new orders since last fetch
      if (lastCount > 0 && fetched.length > lastCount) {
        const newIds = new Set(fetched.slice(0, fetched.length - lastCount).map(o => o._id));
        setNewOrderIds(newIds);
        setTimeout(() => setNewOrderIds(new Set()), 5000);
      }
      setLastCount(fetched.length);
      setOrders(fetched);
    } catch (err) {
      showMsg(err.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, [filterStatus, lastCount]);

  useEffect(() => {
    setLoading(true);
    fetchOrders();
  }, [filterStatus]);

  // Poll for new orders every 30s
  useEffect(() => {
    const timer = setInterval(fetchOrders, 30000);
    return () => clearInterval(timer);
  }, [fetchOrders]);

  const updateStatus = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await api.patch(`/restaurant/orders/${orderId}/status`, { orderStatus: newStatus });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
      showMsg(`Order #${orderId.slice(-6).toUpperCase()} → ${newStatus}`);
    } catch (err) {
      showMsg(err.response?.data?.message || "Update failed");
    } finally {
      setUpdating("");
    }
  };

  const pendingCount = orders.filter(o => ["Placed", "Confirmed"].includes(o.orderStatus)).length;

  return (
    <div className="rest-orders-page">
      <div className="rest-page-header">
        <div>
          <h1>
            <ShoppingBag size={26} /> Orders
            {pendingCount > 0 && (
              <span className="rest-pending-badge">
                <Bell size={13} /> {pendingCount} pending
              </span>
            )}
          </h1>
          <p>Accept, prepare, and dispatch customer orders</p>
        </div>
        <button className="rest-btn-ghost rest-refresh-btn" onClick={() => { setLoading(true); fetchOrders(); }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && <div className="rest-alert rest-alert-success">{message}</div>}

      {/* Status filter tabs */}
      <div className="rest-status-tabs">
        {STATUS_OPTIONS.map(s => (
          <button
            key={s}
            className={`rest-tab ${filterStatus === s ? "rest-tab-active" : ""}`}
            onClick={() => setFilterStatus(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rest-loading"><div className="rest-spinner" /><p>Loading orders...</p></div>
      ) : orders.length === 0 ? (
        <div className="rest-empty-state">
          <ShoppingBag size={52} />
          <h3>No {filterStatus !== "All" ? filterStatus : ""} orders</h3>
          <p>Orders from customers will appear here.</p>
        </div>
      ) : (
        <div className="rest-orders-list">
          {orders.map(order => {
            const isNew = newOrderIds.has(order._id);
            const isExpanded = expandedId === order._id;
            const nextStatuses = STATUS_NEXT[order.orderStatus] || [];
            const col = statusColors[order.orderStatus] || {};

            return (
              <div
                key={order._id}
                className={`rest-order-card ${isNew ? "rest-order-new" : ""}`}
                style={{ borderColor: col.border }}
              >
                {isNew && <div className="rest-new-label"><Bell size={12} /> New Order!</div>}
                <div className="rest-order-top" onClick={() => setExpandedId(isExpanded ? null : order._id)}>
                  <div className="rest-order-meta">
                    <span className="rest-order-id-big">#{order._id.slice(-6).toUpperCase()}</span>
                    <span className="rest-order-customer-name">{order.user?.name || "Customer"}</span>
                    <span className="rest-order-time">{new Date(order.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="rest-order-right">
                    <StatusBadge status={order.orderStatus} />
                    <span className="rest-order-total">₹{order.myTotal ?? order.totalAmount}</span>
                    <span className="rest-pay-method">{order.paymentMethod}</span>
                    <span className="rest-pay-status" style={{ color: order.paymentStatus === "Paid" ? "#4ade80" : "#ff7a00" }}>
                      {order.paymentStatus}
                    </span>
                    <ChevronDown size={16} className={`rest-chevron ${isExpanded ? "rest-chevron-up" : ""}`} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="rest-order-details">
                    <div className="rest-order-items">
                      <h4>Items Ordered</h4>
                      {order.items.map((item, i) => (
                        <div key={i} className="rest-order-item-row">
                          <img
                            src={item.product?.image || "https://placehold.co/50x50/0f1626/00f0ff?text=🍜"}
                            alt={item.name}
                          />
                          <span className="rest-item-name">{item.name}</span>
                          <span className="rest-item-qty">× {item.quantity}</span>
                          <span className="rest-item-price">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="rest-order-addr">
                      <h4>Delivery Address</h4>
                      <p>
                        {order.deliveryAddress?.fullName}<br />
                        {order.deliveryAddress?.phone}<br />
                        {order.deliveryAddress?.addressLine}, {order.deliveryAddress?.city},
                        {order.deliveryAddress?.state} - {order.deliveryAddress?.pincode}
                      </p>
                    </div>

                    {nextStatuses.length > 0 && (
                      <div className="rest-order-actions-row">
                        <span>Update Status:</span>
                        {nextStatuses.map(ns => (
                          <button
                            key={ns}
                            className={`rest-status-btn ${ns === "Cancelled" ? "rest-status-cancel" : "rest-status-advance"}`}
                            onClick={() => updateStatus(order._id, ns)}
                            disabled={updating === order._id}
                          >
                            {ns === "Confirmed" && <CheckCircle size={14} />}
                            {ns === "Preparing" && <ChefHat size={14} />}
                            {ns === "Out for Delivery" && <Truck size={14} />}
                            {ns === "Delivered" && <CheckCircle size={14} />}
                            {ns === "Cancelled" && <XCircle size={14} />}
                            {updating === order._id ? "Updating…" : ns}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RestaurantOrders;
