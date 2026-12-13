import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  User,
  MapPin,
  IndianRupee,
} from "lucide-react";

import api from "../../services/api";

const orderStatuses = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchOrders = async (manual = false) => {
    try {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setMessage("");

      const response = await api.put(`/admin/orders/${orderId}/status`, {
        orderStatus,
      });

      const updatedOrder = response.data.order;

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: updatedOrder?.orderStatus || orderStatus,
                deliveredAt: updatedOrder?.deliveredAt || order.deliveredAt,
              }
            : order,
        ),
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?._id === orderId
          ? {
              ...previousOrder,
              orderStatus: updatedOrder?.orderStatus || orderStatus,
              deliveredAt:
                updatedOrder?.deliveredAt || previousOrder.deliveredAt,
            }
          : previousOrder,
      );

      setMessage("Order status updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = order.user?.name || "";
    const customerEmail = order.user?.email || "";
    const orderId = order._id || "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      customerName.toLowerCase().includes(searchText) ||
      customerEmail.toLowerCase().includes(searchText) ||
      orderId.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || order.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const getStatusClass = (status) =>
    `dashboard-order-status status-${status
      ?.toLowerCase()
      .replace(/\s+/g, "-")}`;

  return (
    <div className="admin-manage-orders-page">
      <div className="admin-dashboard-heading">
        <div>
          <span className="section-tag">ORDER MANAGEMENT</span>
          <h1>Manage Orders</h1>
          <p>View customer orders and manage order progress.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
        >
          <RefreshCw size={16} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <section className="manage-orders-summary">
        <div>
          <ShoppingBag size={22} />
          <p>Total Orders</p>
          <h2>{orders.length}</h2>
        </div>

        <div>
          <Package size={22} />
          <p>Active Orders</p>
          <h2>
            {
              orders.filter(
                (order) =>
                  !["Delivered", "Cancelled"].includes(order.orderStatus),
              ).length
            }
          </h2>
        </div>

        <div>
          <IndianRupee size={22} />
          <p>Delivered Orders</p>
          <h2>
            {orders.filter((order) => order.orderStatus === "Delivered").length}
          </h2>
        </div>
      </section>

      <div className="manage-orders-filters">
        <div className="delivery-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search order ID, customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>

          {orderStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {message && <p className="inventory-success-message">{message}</p>}

      {error && (
        <div className="admin-error-message">
          {error}
          <button onClick={() => fetchOrders(true)}>Try Again</button>
        </div>
      )}

      {loading ? (
        <p className="admin-loading">Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <p className="admin-empty-message">No orders found.</p>
      ) : (
        <div className="inventory-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order._id}>
                  <td>#{order._id.slice(-8).toUpperCase()}</td>

                  <td>
                    <strong>{order.user?.name || "Customer"}</strong>
                    <p>{order.user?.email || ""}</p>
                  </td>

                  <td>
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </td>

                  <td>{formatCurrency(order.totalAmount)}</td>

                  <td>{order.paymentMethod}</td>

                  <td>
                    <span className={getStatusClass(order.orderStatus)}>
                      {order.orderStatus}
                    </span>
                  </td>

                  <td>
                    <button
                      className="inventory-edit-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye size={15} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div
          className="manage-order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="manage-order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="manage-order-modal-header">
              <div>
                <h2>Order Details</h2>
                <p>Order #{selectedOrder._id.slice(-8).toUpperCase()}</p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="manage-order-modal-content">
              <section>
                <h3>
                  <User size={17} /> Customer Information
                </h3>

                <p>
                  {selectedOrder.deliveryAddress?.fullName ||
                    selectedOrder.user?.name ||
                    "Customer"}
                </p>

                <p>{selectedOrder.user?.email || "Email unavailable"}</p>

                <p>Phone: {selectedOrder.deliveryAddress?.phone || "N/A"}</p>
              </section>

              <section>
                <h3>
                  <MapPin size={17} /> Delivery Address
                </h3>

                <p>{selectedOrder.deliveryAddress?.addressLine || ""}</p>

                <p>
                  {selectedOrder.deliveryAddress?.city || ""},{" "}
                  {selectedOrder.deliveryAddress?.state || ""}
                </p>

                <p>PIN: {selectedOrder.deliveryAddress?.pincode || "N/A"}</p>
              </section>

              <section>
                <h3>
                  <Package size={17} /> Ordered Products
                </h3>

                {selectedOrder.items?.map((item, index) => (
                  <div
                    className="manage-order-item"
                    key={item.product || index}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <p>
                        Quantity: {item.quantity} {item.unit}
                      </p>
                    </div>

                    <strong>
                      {formatCurrency(item.price * item.quantity)}
                    </strong>
                  </div>
                ))}
              </section>

              <section>
                <h3>Payment Summary</h3>

                <p>Subtotal: {formatCurrency(selectedOrder.subtotal)}</p>

                <p>Delivery Fee: {formatCurrency(selectedOrder.deliveryFee)}</p>

                <h3>Total: {formatCurrency(selectedOrder.totalAmount)}</h3>

                <p>Payment Method: {selectedOrder.paymentMethod}</p>
                <p>Payment Status: {selectedOrder.paymentStatus}</p>
              </section>

              <section>
                <h3>Update Order Status</h3>

                <select
                  value={selectedOrder.orderStatus}
                  disabled={
                    updatingId === selectedOrder._id ||
                    ["Delivered", "Cancelled"].includes(
                      selectedOrder.orderStatus,
                    )
                  }
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder._id, e.target.value)
                  }
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === selectedOrder._id && <p>Updating order...</p>}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageOrders;
