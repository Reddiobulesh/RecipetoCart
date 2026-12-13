import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Truck,
  ShoppingBag,
  ArrowLeft,
  CreditCard,
  Wallet,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Smartphone,
  X,
  ScanLine,
  Check,
  Radio,
  Clock
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useLocation } from "../../context/useLocation";

// Dynamic loader for Razorpay Checkout SDK
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const { currentPlace } = useLocation();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI_QR"); // Default to UPI QR scanner

  // State for the Live UPI QR Scanner Modal
  const [showQrModal, setShowQrModal] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [qrScanning, setQrScanning] = useState(false);
  const [qrSuccess, setQrSuccess] = useState(false);

  const [address, setAddress] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    addressLine: currentPlace?.address || "Silk Board, Bangalore",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560068",
  });

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await api.get("/cart");
        setCart(response.data.cart || response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load your cart.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const items = cart?.items || [];

  const subtotal = items.reduce((total, item) => {
    const product = item.product;
    if (!product) return total;

    const price = product.discountPrice ?? product.price ?? 0;
    return total + price * item.quantity;
  }, 0);

  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 500 ? 0 : 40;
  const totalAmount = subtotal + deliveryFee;

  const handleChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setPlacingOrder(true);

      // STEP 1: Create pending order on server
      const backendPaymentMethod = paymentMethod === "COD" ? "COD" : "ONLINE";
      const response = await api.post("/orders/place", {
        ...address,
        deliveryAddress: address,
        paymentMethod: backendPaymentMethod,
      });

      if (!response.data.success) {
        setError(response.data.message || "Unable to place your order.");
        setPlacingOrder(false);
        return;
      }

      // 1. CASH ON DELIVERY
      if (paymentMethod === "COD") {
        await refreshCart();
        navigate(`/orders/${response.data.order._id}`);
        return;
      }

      const order = response.data.order;
      setActiveOrder(order);

      // 2. UPI SCANNER (QR CODE MODAL)
      if (paymentMethod === "UPI_QR") {
        setPlacingOrder(false);
        setShowQrModal(true);
        return;
      }

      // 3. RAZORPAY STANDARD GATEWAY POPUP
      await launchRazorpayModal(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Order placement failed. Please verify your details and try again.",
      );
      setPlacingOrder(false);
    }
  };

  // Launch Razorpay standard popup
  const launchRazorpayModal = async (orderData) => {
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      setError("Razorpay SDK could not be loaded. Please check your internet connection.");
      setPlacingOrder(false);
      return;
    }

    const { keyId, amount, currency, razorpayOrderId, orderId } = orderData;

    const options = {
      key: keyId || "rzp_test_U4iaA65tRlDXK0",
      amount: amount,
      currency: currency || "INR",
      name: "Neon Ramen Cart",
      description: "Fresh Food & Recipe Cart Order (Test Mode)",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200",
      order_id: razorpayOrderId,
      prefill: {
        name: address.fullName,
        email: user?.email || "",
        contact: address.phone,
      },
      notes: {
        address: `${address.addressLine}, ${address.city}`,
      },
      theme: {
        color: "#ff7a00",
        backdrop_color: "rgba(7, 9, 14, 0.9)",
      },
      handler: async function (paymentResponse) {
        try {
          setVerifyingPayment(true);
          const verifyRes = await api.post("/orders/verify-payment", {
            razorpay_order_id: paymentResponse.razorpay_order_id,
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_signature: paymentResponse.razorpay_signature,
          });

          if (verifyRes.data.success) {
            await refreshCart();
            navigate(`/orders/${verifyRes.data.order?._id || orderId}`);
          } else {
            setError(verifyRes.data.message || "Payment verification failed.");
          }
        } catch (verifyErr) {
          setError(
            verifyErr.response?.data?.message ||
              "Payment verification check failed. Please check your orders."
          );
        } finally {
          setVerifyingPayment(false);
          setPlacingOrder(false);
        }
      },
      modal: {
        ondismiss: function () {
          setPlacingOrder(false);
        },
      },
    };

    const razorpayInstance = new window.Razorpay(options);

    razorpayInstance.on("payment.failed", function (failRes) {
      setPlacingOrder(false);
      setError(`Payment Failed: ${failRes.error?.description || "Transaction declined in test mode."}`);
    });

    razorpayInstance.open();
  };

  // Simulate or verify UPI Scan & Pay
  const handleConfirmUpiScan = async () => {
    if (!activeOrder) return;

    try {
      setQrScanning(true);
      setError("");

      // Simulate network scan verification delay
      await new Promise((resolve) => setTimeout(resolve, 1400));

      const res = await api.post("/orders/verify-upi-qr", {
        orderId: activeOrder._id,
        upiTxnId: `UPI_SCAN_${Date.now()}`,
      });

      if (res.data.success) {
        setQrSuccess(true);
        await refreshCart();
        setTimeout(() => {
          setShowQrModal(false);
          navigate(`/orders/${activeOrder._id}`);
        }, 1500);
      } else {
        setError(res.data.message || "UPI verification failed.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to confirm UPI scan.");
    } finally {
      setQrScanning(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <p className="loading-text">Loading checkout...</p>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <div className="empty-cart animate-fade-up">
          <ShoppingBag size={55} />
          <h2>Your cart is empty</h2>
          <p>Add products before proceeding to checkout.</p>
          <Link to="/products" className="continue-shopping-btn">
            Start Shopping
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="checkout-page">
        <div className="checkout-heading animate-fade-up">
          <span className="section-tag">ALMOST THERE</span>
          <h1>Checkout</h1>
          <p>Enter your delivery details to place your order.</p>
        </div>

        {error && (
          <div className="products-message">
            {error}
            <button type="button" onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}

        <form className="checkout-layout animate-fade-up" onSubmit={handlePlaceOrder}>
          <section className="checkout-form-section">
            <div className="checkout-section-title">
              <MapPin size={21} />
              <h2>Delivery Address</h2>
            </div>

            <div className="checkout-fields">
              <div className="checkout-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={address.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={address.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  title="Enter a valid 10-digit phone number"
                  required
                />
              </div>

              <div className="checkout-field full-width">
                <label>House / Street Address</label>
                <textarea
                  name="addressLine"
                  placeholder="Enter house number, street and area"
                  value={address.addressLine}
                  onChange={handleChange}
                  rows={3}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  placeholder="Enter city"
                  value={address.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  placeholder="Enter state"
                  value={address.state}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>PIN Code</label>
                <input
                  type="text"
                  name="pincode"
                  placeholder="6-digit PIN code"
                  value={address.pincode}
                  onChange={handleChange}
                  pattern="[0-9]{6}"
                  maxLength={6}
                  title="Enter a valid 6-digit PIN code"
                  required
                />
              </div>
            </div>

            <div className="checkout-section-title payment-title">
              <CreditCard size={21} />
              <h2>Payment Method</h2>
            </div>

            <div className="payment-options-list">
              {/* OPTION 1: UPI SCAN & PAY (QR CODE SCANNER) */}
              <label
                className={`payment-option cyber-payment-card ${paymentMethod === "UPI_QR" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="UPI_QR"
                  checked={paymentMethod === "UPI_QR"}
                  onChange={() => setPaymentMethod("UPI_QR")}
                />
                <div className="payment-card-icon-wrap upi-qr-icon">
                  <QrCode size={26} className="text-orange" />
                </div>
                <div className="payment-card-info">
                  <div className="payment-card-header">
                    <strong>UPI Scan & Pay (Live QR Scanner)</strong>
                    <span className="test-mode-chip highlighted">RECOMMENDED · INSTANT</span>
                  </div>
                  <p>Scan the on-screen QR Code using Google Pay, PhonePe, Paytm, or BHIM to place your order instantly.</p>
                  <div className="payment-sub-badges">
                    <span className="pay-badge highlight-cyan">📱 Live QR Scanner</span>
                    <span className="pay-badge">⚡ Google Pay</span>
                    <span className="pay-badge">🟣 PhonePe</span>
                    <span className="pay-badge">🔵 Paytm</span>
                    <span className="pay-badge">🟢 BHIM UPI</span>
                  </div>
                </div>
              </label>

              {/* OPTION 2: RAZORPAY GATEWAY */}
              <label
                className={`payment-option cyber-payment-card ${paymentMethod === "RAZORPAY" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="RAZORPAY"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                />
                <div className="payment-card-icon-wrap online-icon">
                  <CreditCard size={24} className="text-neon-cyan" />
                </div>
                <div className="payment-card-info">
                  <div className="payment-card-header">
                    <strong>Razorpay Standard Gateway</strong>
                    <span className="test-mode-chip">TEST MODE · ZERO RISK</span>
                  </div>
                  <p>Pay via Razorpay popup window with Debit/Credit Cards, Netbanking, or Wallets.</p>
                  <div className="payment-sub-badges">
                    <span className="pay-badge">💳 All Cards</span>
                    <span className="pay-badge">🏦 Netbanking</span>
                    <span className="pay-badge">👛 Wallets</span>
                  </div>
                </div>
              </label>

              {/* OPTION 3: CASH ON DELIVERY */}
              <label
                className={`payment-option cyber-payment-card ${paymentMethod === "COD" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />
                <div className="payment-card-icon-wrap cod-icon">
                  <Wallet size={24} className="text-neon-pink" />
                </div>
                <div className="payment-card-info">
                  <div className="payment-card-header">
                    <strong>Cash on Delivery (COD)</strong>
                  </div>
                  <p>Pay in cash or UPI directly when your hot food cart order arrives.</p>
                </div>
              </label>
            </div>
          </section>

          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <div className="checkout-products">
              {items.map((item) => {
                if (!item.product) return null;

                const price = item.product.discountPrice ?? item.product.price;

                return (
                  <div className="checkout-product" key={item.product._id}>
                    <img
                      src={
                        item.product.image ||
                        "https://placehold.co/100x100?text=Product"
                      }
                      alt={item.product.name}
                    />

                    <div>
                      <strong>{item.product.name}</strong>
                      <p>Quantity: {item.quantity}</p>
                    </div>

                    <strong>₹{price * item.quantity}</strong>
                  </div>
                );
              })}
            </div>

            <div className="checkout-summary-row">
              <span>Subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>

            <div className="checkout-summary-row">
              <span>Delivery Fee</span>
              <strong>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</strong>
            </div>

            <div className="checkout-total">
              <span>Total Amount</span>
              <strong>₹{totalAmount}</strong>
            </div>

            <button
              type="submit"
              className="place-order-btn btn-glow"
              disabled={placingOrder || verifyingPayment}
            >
              {paymentMethod === "UPI_QR" ? (
                <>
                  <QrCode size={18} />
                  {placingOrder ? "Generating UPI Scanner..." : `Scan & Pay ₹${totalAmount} via UPI`}
                </>
              ) : paymentMethod === "RAZORPAY" ? (
                <>
                  <CreditCard size={18} />
                  {verifyingPayment
                    ? "Verifying Razorpay Payment..."
                    : placingOrder
                    ? "Launching Razorpay Modal..."
                    : `Pay ₹${totalAmount} via Razorpay`}
                </>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  {placingOrder ? "Placing Order..." : `Confirm COD Order (₹${totalAmount})`}
                </>
              )}
            </button>

            <p className="checkout-secure-note">
              <ShieldCheck size={16} className="text-orange" />
              100% Secure Checkout powered by Razorpay Test Gateway & Smart UPI.
            </p>

            <Link to="/cart" className="checkout-back-link">
              <ArrowLeft size={16} />
              Back to Cart
            </Link>
          </aside>
        </form>

        {/* ==========================================================================
            LIVE CYBERPUNK UPI QR SCANNER MODAL WINDOW
            ========================================================================== */}
        {showQrModal && activeOrder && (
          <div className="upi-modal-backdrop animate-fade-in" onClick={() => !qrScanning && setShowQrModal(false)}>
            <div className="upi-scanner-card animate-scale-in" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="upi-modal-close-btn"
                onClick={() => !qrScanning && setShowQrModal(false)}
                disabled={qrScanning}
              >
                <X size={18} />
              </button>

              <div className="upi-modal-header">
                <div className="upi-live-badge">
                  <span className="live-dot-pulse" />
                  <span>INSTANT UPI SCANNER · DEMO TEST MODE</span>
                </div>
                <h3 className="upi-modal-title">Scan QR Code to Complete Order</h3>
                <p className="upi-modal-subtitle">
                  Scan with <strong>Google Pay, PhonePe, Paytm, or BHIM</strong> to authorize payment.
                </p>
              </div>

              {/* QR SCANNER VIEWFINDER WITH SWEEPING LASER BEAM */}
              <div className="upi-qr-viewfinder">
                <div className="qr-corner-bracket top-left" />
                <div className="qr-corner-bracket top-right" />
                <div className="qr-corner-bracket bottom-left" />
                <div className="qr-corner-bracket bottom-right" />

                {/* Animated Sweeping Laser Bar */}
                <div className={`qr-laser-scanner ${qrScanning ? "laser-scanning" : ""}`} />

                {/* Real High-Resolution UPI QR Code */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&margin=8&color=07090e&bgcolor=ffffff&data=${encodeURIComponent(
                    `upi://pay?pa=reddiobulesh@okaxis&pn=NeonRamenCart&am=${totalAmount}&cu=INR&tn=Order_${activeOrder._id}`
                  )}`}
                  alt="UPI Payment QR Code"
                  className="upi-qr-image"
                />

                {/* Success Overlay when payment confirms */}
                {qrSuccess && (
                  <div className="qr-success-overlay animate-scale-in">
                    <CheckCircle2 size={68} className="text-orange" />
                    <h4>Payment Confirmed!</h4>
                    <p>Order is being routed to the cart...</p>
                  </div>
                )}
              </div>

              {/* AMOUNT & TELEMETRY */}
              <div className="upi-amount-pill">
                <span className="upi-label">TOTAL PAYABLE:</span>
                <span className="upi-val">₹{totalAmount}</span>
              </div>

              {/* SUPPORTED UPI APPS BADGES */}
              <div className="upi-apps-row">
                <div className="upi-app-chip gpay">Google Pay</div>
                <div className="upi-app-chip phonepe">PhonePe</div>
                <div className="upi-app-chip paytm">Paytm</div>
                <div className="upi-app-chip bhim">BHIM UPI</div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="upi-modal-actions">
                <button
                  type="button"
                  className="btn-upi-simulate-scan"
                  onClick={handleConfirmUpiScan}
                  disabled={qrScanning || qrSuccess}
                >
                  {qrScanning ? (
                    <>
                      <ScanLine size={18} className="animate-spin" /> Verifying Bank Scan...
                    </>
                  ) : qrSuccess ? (
                    <>
                      <Check size={18} /> Payment Verified!
                    </>
                  ) : (
                    <>
                      <ScanLine size={18} /> ⚡ Scan & Confirm Order (Demo Mode)
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn-upi-switch-razorpay"
                  onClick={() => {
                    setShowQrModal(false);
                    launchRazorpayModal({
                      keyId: "rzp_test_U4iaA65tRlDXK0",
                      amount: Math.round(totalAmount * 100),
                      currency: "INR",
                      razorpayOrderId: activeOrder.razorpayOrderId,
                      orderId: activeOrder._id,
                    });
                  }}
                  disabled={qrScanning || qrSuccess}
                >
                  <CreditCard size={15} /> Open Razorpay Popup
                </button>
              </div>

              <div className="upi-modal-footer-note">
                <Clock size={13} /> Demo test gateway active · Zero real money deducted
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default Checkout;
