import { useEffect, useState } from "react";
import { Search, RefreshCw, ShoppingBag, Eye, X } from "lucide-react";

import api from "../../services/api";

const orderStatuses = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setMessage("");

      await api.put(`/admin/orders/${orderId}/status`, {
        orderStatus: status,
      });

      const response = await api.get("/admin/orders");
      const freshOrders = response.data.orders || [];
      setOrders(freshOrders);

      if (selectedOrder?._id === orderId) {
        const updatedOrder = freshOrders.find((order) => order._id === orderId);
        setSelectedOrder(updatedOrder || null);
      }

      setMessage(`Order status updated to "${status}".`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replaceAll(" ", "-");
  };

  const filteredOrders = orders.filter((order) => {
    const query = search.toLowerCase();

    const matchesSearch =
      order._id?.toLowerCase().includes(query) ||
      order.user?.name?.toLowerCase().includes(query) ||
      order.user?.email?.toLowerCase().includes(query) ||
      order.orderStatus?.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || order.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="admin-products-page">
      <div className="admin-page-heading animate-fade-up">
        <div>
          <span className="section-tag">ORDER MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Manage customer orders and delivery status.</p>
        </div>

        <button
          type="button"
          className="admin-add-btn"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      {message && <div className="inventory-success-message">{message}</div>}
      {error && <div className="admin-error-message">{error}</div>}

      <div className="admin-products-toolbar">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order ID or customer..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="admin-toolbar-right">
          <select
            className="admin-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter orders by status"
          >
            <option value="All">All Statuses</option>
            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <span className="admin-product-count">
            {filteredOrders.length} Orders
          </span>
        </div>
      </div>

      {loading ? (
        <p className="admin-loading">Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <div className="admin-no-products">
          <ShoppingBag size={45} />
          <h3>No orders found</h3>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (
        <div className="admin-products-table-card animate-fade-up">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                    </td>

                    <td>
                      <div>
                        <strong>{order.user?.name || "Customer"}</strong>
                        <p className="admin-order-email">
                          {order.user?.email || ""}
                        </p>
                      </div>
                    </td>

                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>

                    <td>
                      <strong>₹{order.totalAmount}</strong>
                    </td>

                    <td>
                      <span className="admin-payment-label">
                        {order.paymentMethod}
                      </span>
                      <p className="admin-order-email">{order.paymentStatus}</p>
                    </td>

                    <td>
                      <select
                        className={`admin-order-status ${getStatusClass(order.orderStatus)}`}
                        value={order.orderStatus}
                        disabled={
                          updatingId === order._id ||
                          ["Delivered", "Cancelled"].includes(order.orderStatus)
                        }
                        onChange={(event) =>
                          updateStatus(order._id, event.target.value)
                        }
                      >
                        {orderStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-edit-btn"
                        title="View order details"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="admin-product-modal admin-order-modal animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <h2>Order Details</h2>
                <p>Order #{selectedOrder._id.slice(-8).toUpperCase()}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-order-detail-section">
              <h3>Customer Information</h3>
              <p>
                <strong>Name:</strong> {selectedOrder.user?.name || "Customer"}
              </p>
              <p>
                <strong>Email:</strong>{" "}
                {selectedOrder.user?.email || "Not available"}
              </p>
            </div>

            <div className="admin-order-detail-section">
              <h3>Delivery Address</h3>
              <p>{selectedOrder.deliveryAddress?.fullName}</p>
              <p>{selectedOrder.deliveryAddress?.phone}</p>
              <p>{selectedOrder.deliveryAddress?.addressLine}</p>
              <p>
                {selectedOrder.deliveryAddress?.city},{" "}
                {selectedOrder.deliveryAddress?.state} -{" "}
                {selectedOrder.deliveryAddress?.pincode}
              </p>
            </div>

            <div className="admin-order-detail-section">
              <h3>Ordered Products</h3>

              {selectedOrder.items?.map((item, index) => (
                <div
                  className="admin-order-item"
                  key={`${item.product || item.name}-${index}`}
                >
                  <div>
                    <strong>{item.name}</strong>
                    <p>
                      Quantity: {item.quantity} {item.unit}
                    </p>
                  </div>

                  <strong>₹{item.price * item.quantity}</strong>
                </div>
              ))}
            </div>

            <div className="admin-order-total">
              <p>Subtotal: ₹{selectedOrder.subtotal}</p>
              <p>Delivery: ₹{selectedOrder.deliveryFee}</p>
              <h3>Total: ₹{selectedOrder.totalAmount}</h3>
            </div>

            <div className="admin-order-detail-section">
              <h3>Update Order Status</h3>

              <select
                className={`admin-order-status ${getStatusClass(selectedOrder.orderStatus)}`}
                value={selectedOrder.orderStatus}
                disabled={
                  updatingId === selectedOrder._id ||
                  ["Delivered", "Cancelled"].includes(selectedOrder.orderStatus)
                }
                onChange={(event) =>
                  updateStatus(selectedOrder._id, event.target.value)
                }
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
