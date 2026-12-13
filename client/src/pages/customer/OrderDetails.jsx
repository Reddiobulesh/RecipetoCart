import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  CalendarDays,
  Truck,
  CheckCircle,
  XCircle,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../../services/api";

const ORDER_STEPS = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
];

const OrderDetails = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data.order);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load order details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );
    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");
      const response = await api.put(`/orders/${id}/cancel`);
      setOrder(response.data.order);
      setMessage("Order cancelled and product stock restored.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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

  if (loading) {
    return (
      <>
        <Navbar />
        <p className="loading-text">Loading order details...</p>
      </>
    );
  }

  if (error && !order) {
    return (
      <>
        <Navbar />
        <div className="order-error">
          <h2>Order not found</h2>
          <p>{error || "This order could not be found."}</p>
          <Link to="/orders">Back to My Orders</Link>
        </div>
      </>
    );
  }

  const address = order.deliveryAddress || {};
  const activeStepIndex = ORDER_STEPS.indexOf(order.orderStatus);
  const canCancel = ["Placed", "Confirmed"].includes(order.orderStatus);

  return (
    <>
      <Navbar />

      <main className="order-details-page">
        <Link to="/orders" className="order-back-link">
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>

        {message && (
          <div className="products-message animate-fade-up">
            <span>{message}</span>
            <button type="button" onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="products-message">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}

        <div className="order-details-heading animate-fade-up">
          <div>
            <span className="section-tag">ORDER INFORMATION</span>
            <h1>Order Details</h1>
            <p>Order #{order._id.slice(-8).toUpperCase()}</p>
          </div>

          <div className="order-heading-actions">
            <span className={`order-status ${getStatusClass(order.orderStatus)}`}>
              {order.orderStatus}
            </span>

            {canCancel && (
              <button
                type="button"
                className="cancel-order-btn"
                onClick={handleCancelOrder}
                disabled={cancelling}
              >
                <XCircle size={16} />
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            )}
          </div>
        </div>

        {order.orderStatus !== "Cancelled" && (
          <section className="order-tracker animate-fade-up">
            {ORDER_STEPS.map((step, index) => {
              const reached = activeStepIndex >= index;
              return (
                <div
                  className={`order-step ${reached ? "reached" : ""}`}
                  key={step}
                >
                  <div className="order-step-dot">{index + 1}</div>
                  <span>{step}</span>
                </div>
              );
            })}
          </section>
        )}

        <section className="order-details-grid">
          {/* ORDER ITEMS */}
          <div className="order-details-main">
            <div className="order-details-card">
              <h2>
                <Package size={20} />
                Ordered Products
              </h2>

              {order.items?.map((item, index) => (
                <div className="order-detail-product" key={item._id || index}>
                  <div className="order-product-icon">
                    <Package size={25} />
                  </div>

                  <div className="order-product-info">
                    <strong>{item.name}</strong>
                    <p>
                      Quantity: {item.quantity} {item.unit || ""}
                    </p>
                    <span>₹{item.price} per unit</span>
                  </div>

                  <strong className="order-item-total">
                    ₹{item.price * item.quantity}
                  </strong>
                </div>
              ))}
            </div>

            {/* DELIVERY ADDRESS */}
            <div className="order-details-card">
              <h2>
                <MapPin size={20} />
                Delivery Address
              </h2>

              <div className="order-address">
                <strong>{address.fullName}</strong>
                <p>{address.addressLine}</p>
                <p>
                  {address.city}, {address.state} - {address.pincode}
                </p>
                <p>Phone: {address.phone}</p>
              </div>
            </div>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="order-details-sidebar">
            <div className="order-details-card">
              <h2>
                <Truck size={20} />
                Order Summary
              </h2>

              <div className="order-summary-line">
                <span>Order Date</span>
                <strong>{formatDate(order.createdAt)}</strong>
              </div>

              <div className="order-summary-line">
                <span>Payment Method</span>
                <strong>{order.paymentMethod}</strong>
              </div>

              <div className="order-summary-line">
                <span>Payment Status</span>
                <strong>{order.paymentStatus}</strong>
              </div>

              <div className="order-summary-line">
                <span>Subtotal</span>
                <strong>₹{order.subtotal}</strong>
              </div>

              <div className="order-summary-line">
                <span>Delivery Fee</span>
                <strong>₹{order.deliveryFee}</strong>
              </div>

              <div className="order-summary-total">
                <span>Total Amount</span>
                <strong>₹{order.totalAmount}</strong>
              </div>
            </div>

            {/* DELIVERY INFORMATION */}
            <div className="order-details-card">
              <h2>
                <CalendarDays size={20} />
                Delivery Information
              </h2>

              <div className="delivery-information">
                <p>Estimated Delivery</p>
                <strong>
                  {order.estimatedDelivery
                    ? formatDate(order.estimatedDelivery)
                    : "To be confirmed"}
                </strong>
              </div>

              {order.orderStatus === "Delivered" && (
                <div className="delivered-message">
                  <CheckCircle size={18} />
                  Order successfully delivered
                </div>
              )}
            </div>
          </aside>
        </section>
      </main>
    </>
  );
};

export default OrderDetails;
