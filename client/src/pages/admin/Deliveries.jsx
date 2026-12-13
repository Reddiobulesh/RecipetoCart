
import { useEffect, useState } from "react";
import {
  Truck,
  RefreshCw,
  Search,
  MapPin,
  Phone,
  Package,
} from "lucide-react";
import api from "../../services/api";

const deliveryStatuses = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const Deliveries = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load delivery information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setMessage("");

      const response = await api.put(
        `/admin/orders/${orderId}/status`,
        { orderStatus: newStatus }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus:
                  response.data.order?.orderStatus || newStatus,
              }
            : order
        )
      );

      setMessage("Delivery status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update delivery status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = order.user?.name || "";
    const orderId = order._id || "";
    const status = order.orderStatus || "";

    const searchText = search.toLowerCase();

    return (
      customerName.toLowerCase().includes(searchText) ||
      orderId.toLowerCase().includes(searchText) ||
      status.toLowerCase().includes(searchText)
    );
  });

  const getStatusClass = (status) => {
    return `delivery-status status-${status
      ?.toLowerCase()
      .replace(/\s+/g, "-")}`;
  };

  return (
    <div className="admin-deliveries-page">
      <div className="admin-dashboard-heading">
        <div>
          <span className="section-tag">ORDER MANAGEMENT</span>
          <h1>Delivery Management</h1>
          <p>Monitor orders and manage delivery progress.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchDeliveries}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="delivery-summary">
        <div className="delivery-summary-card">
          <Package size={22} />
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="delivery-summary-card">
          <Truck size={22} />
          <div>
            <p>Out for Delivery</p>
            <h2>
              {
                orders.filter(
                  (order) =>
                    order.orderStatus === "Out for Delivery"
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="delivery-summary-card">
          <MapPin size={22} />
          <div>
            <p>Delivered</p>
            <h2>
              {
                orders.filter(
                  (order) => order.orderStatus === "Delivered"
                ).length
              }
            </h2>
          </div>
        </div>
      </div>

      <div className="delivery-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search by customer, order ID or status..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && (
        <p className="delivery-success-message">{message}</p>
      )}

      {error && (
        <div className="admin-error-message">
          {error}
          <button onClick={fetchDeliveries}>Try Again</button>
        </div>
      )}

      {loading ? (
        <p className="admin-loading">Loading deliveries...</p>
      ) : filteredOrders.length === 0 ? (
        <div className="admin-empty-message">
          No delivery orders found.
        </div>
      ) : (
        <div className="delivery-orders-list">
          {filteredOrders.map((order) => (
            <div className="delivery-order-card" key={order._id}>
              <div className="delivery-order-header">
                <div>
                  <h3>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h3>

                  <p>
                    {new Date(order.createdAt).toLocaleDateString(
                      "en-IN"
                    )}
                  </p>
                </div>

                <span className={getStatusClass(order.orderStatus)}>
                  {order.orderStatus}
                </span>
              </div>

              <div className="delivery-order-details">
                <div>
                  <strong>Customer</strong>
                  <p>{order.user?.name || "Customer"}</p>
                  <p>{order.user?.email || "Email unavailable"}</p>
                </div>

                <div>
                  <strong>Delivery Address</strong>
                  <p>
                    <MapPin size={14} />
                    {order.deliveryAddress?.addressLine || "Not available"}
                  </p>
                  <p>
                    {order.deliveryAddress?.city || ""},{" "}
                    {order.deliveryAddress?.state || ""}
                  </p>
                  <p>
                    PIN: {order.deliveryAddress?.pincode || "N/A"}
                  </p>
                </div>

                <div>
                  <strong>Contact</strong>
                  <p>
                    <Phone size={14} />
                    {order.deliveryAddress?.phone || "Not available"}
                  </p>
                </div>

                <div>
                  <strong>Order Amount</strong>
                  <p>
                    ₹{Number(order.totalAmount || 0).toFixed(2)}
                  </p>
                  <p>Payment: {order.paymentMethod || "N/A"}</p>
                </div>
              </div>

              <div className="delivery-order-footer">
                <label htmlFor={`status-${order._id}`}>
                  Update Delivery Status
                </label>

                <select
                  id={`status-${order._id}`}
                  value={order.orderStatus}
                  disabled={
                    updatingId === order._id ||
                    ["Delivered", "Cancelled"].includes(
                      order.orderStatus
                    )
                  }
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value)
                  }
                >
                  {deliveryStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === order._id && (
                  <span>Updating...</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Deliveries;
