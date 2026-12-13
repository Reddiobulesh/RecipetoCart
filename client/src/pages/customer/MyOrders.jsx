import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  CalendarDays,
  ArrowRight,
  ShoppingBag,
  Clock,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../../services/api";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/my-orders");
        setOrders(response.data.orders || []);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load your orders.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Delivered":
        return "status-delivered";
      case "Cancelled":
        return "status-cancelled";
      case "Out for Delivery":
        return "status-shipping";
      case "Preparing":
        return "status-preparing";
      case "Confirmed":
        return "status-confirmed";
      default:
        return "status-placed";
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === "All") return true;
    if (filter === "Active") {
      return !["Delivered", "Cancelled"].includes(order.orderStatus);
    }
    return order.orderStatus === filter;
  });

  return (
    <>
      <Navbar />

      <main className="my-orders-page">
        <div className="orders-heading animate-fade-up">
          <span className="section-tag">YOUR PURCHASES</span>
          <h1>My Orders</h1>
          <p>View and track all your Recipe-to-Cart orders.</p>
        </div>

        {!loading && orders.length > 0 && (
          <div className="orders-filter-tabs">
            {["All", "Active", "Delivered", "Cancelled"].map((tab) => (
              <button
                type="button"
                key={tab}
                className={`category-pill ${filter === tab ? "active" : ""}`}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {loading && <p className="loading-text">Loading your orders...</p>}

        {error && <div className="products-message">{error}</div>}

        {!loading && !error && filteredOrders.length === 0 && (
          <section className="empty-orders animate-fade-up">
            <ShoppingBag size={60} />
            <h2>{orders.length === 0 ? "No orders yet!" : "No orders in this filter"}</h2>
            <p>
              {orders.length === 0
                ? "Your placed orders will appear here."
                : "Try selecting another order status tab."}
            </p>

            <Link to="/products" className="continue-shopping-btn">
              Start Shopping
            </Link>
          </section>
        )}

        {!loading && filteredOrders.length > 0 && (
          <section className="orders-list">
            {filteredOrders.map((order, index) => (
              <article
                className="order-card animate-fade-up"
                style={{ animationDelay: `${index * 60}ms` }}
                key={order._id}
              >
                <div className="order-card-header">
                  <div>
                    <span className="order-label">ORDER ID</span>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  </div>

                  <span
                    className={`order-status ${getStatusClass(
                      order.orderStatus,
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                <div className="order-card-info">
                  <div>
                    <CalendarDays size={17} />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>

                  <div>
                    <Package size={17} />
                    <span>{order.items?.length || 0} products</span>
                  </div>

                  <div>
                    <Clock size={17} />
                    <span>{order.paymentMethod}</span>
                  </div>
                </div>

                <div className="order-products-preview">
                  {order.items?.slice(0, 3).map((item, idx) => (
                    <div key={item._id || idx}>
                      {item.name || item.productName || "Product"} ×{" "}
                      {item.quantity}
                    </div>
                  ))}

                  {order.items?.length > 3 && (
                    <span>+{order.items.length - 3} more products</span>
                  )}
                </div>

                <div className="order-card-footer">
                  <div>
                    <span>Total Amount</span>
                    <strong>₹{order.totalAmount}</strong>
                  </div>

                  <div>
                    <span>Payment</span>
                    <strong>{order.paymentStatus}</strong>
                  </div>

                  <Link to={`/orders/${order._id}`} className="view-order-btn">
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </>
  );
};

export default MyOrders;
