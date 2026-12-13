import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  ArrowLeft,
  Minus,
  Plus,
  CheckCircle,
  Check,
  MapPin,
  Clock,
  Store,
  ShieldCheck,
  Navigation,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useLocation } from "../../context/useLocation";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const { calculateDistanceAndEta, currentPlace } = useLocation();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/products/${id}`);
        setProduct(response.data.product || null);
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to load product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const increaseQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity((previous) => previous + 1);
    }
  };

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      await api.post("/cart/add", {
        productId: product._id,
        quantity,
      });
      await refreshCart();
      setAdded(true);
      setMessage(`Added ${quantity} ${product.unit} of ${product.name} to cart.`);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Please login to add products to your cart.",
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <p className="loading-text">Loading product...</p>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="empty-products">
          <h2>Product not found</h2>
          <Link to="/products" className="primary-btn">
            Back to Products
          </Link>
        </div>
      </>
    );
  }

  const price = product.discountPrice ?? product.price;

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <Link to="/products" className="back-link">
          <ArrowLeft size={18} /> Back to Products
        </Link>

        {message && (
          <div className="products-message animate-fade-up">
            <div className="products-message-text">
              <span>{message}</span>
              {added && (
                <Link to="/cart" className="products-message-link">
                  Go to Cart →
                </Link>
              )}
            </div>
            <button type="button" onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        <section className="product-details-container animate-fade-up">
          <div className="details-image">
            <img
              src={product.image || "https://placehold.co/600x500?text=Product"}
              alt={product.name}
            />
          </div>

          <div className="details-content">
            <span className="section-tag">
              {product.category?.name || "Grocery"}
            </span>

            <h1>{product.name}</h1>

            <p className="details-description">
              {product.description || "Fresh quality grocery product."}
            </p>

            <div className="details-price">
              <strong>₹{price}</strong>

              {product.discountPrice != null && <del>₹{product.price}</del>}
            </div>

            {/* RESTAURANT / SHOP DISTANCE & DELIVERY ESTIMATE */}
            {(() => {
              const locInfo = calculateDistanceAndEta(product.owner, product.preparationTime);
              const isShop = product.owner?.role === "shop" || Boolean(product.owner?.shopName);
              const storeName = isShop
                ? product.owner?.shopName || "Grocery Mart"
                : product.owner?.restaurantName || "Restaurant Partner";
              const storeAddress = isShop
                ? product.owner?.shopAddress || locInfo.storeAddress
                : product.owner?.restaurantAddress || locInfo.storeAddress;

              return (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
                    gap: "12px",
                    margin: "18px 0",
                    padding: "16px",
                    background: "rgba(14, 21, 38, 0.9)",
                    border: "1px solid rgba(0, 240, 255, 0.25)",
                    borderRadius: "14px",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "rgba(0, 240, 255, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00f0ff" }}>
                      <Navigation size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: "11px", color: "#94a3b8", display: "block" }}>DISTANCE FROM YOU</span>
                      <strong style={{ fontSize: "14px", color: "#ffffff" }}>
                        {locInfo.distanceKm.toFixed(1)} km from {currentPlace.label}
                      </strong>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "rgba(255, 122, 0, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ff7a00" }}>
                      <Clock size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: "11px", color: "#94a3b8", display: "block" }}>ESTIMATED DELIVERY</span>
                      <strong style={{ fontSize: "14px", color: "#ff7a00" }}>
                        {locInfo.etaMinsText}
                      </strong>
                    </div>
                  </div>

                  {/* OUTLET & SHARED ADDRESS DETAILS */}
                  <div
                    style={{
                      gridColumn: "1 / -1",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      fontSize: "12.5px",
                      color: "#cbd5e1",
                      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                      paddingTop: "12px",
                      marginTop: "4px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Store size={15} color={isShop ? "#00f0ff" : "#ff7a00"} />
                      <span>
                        {isShop ? "Stocked & Fulfilled by" : "Prepared fresh by"}{" "}
                        <strong style={{ color: isShop ? "#00f0ff" : "#ff7a00" }}>{storeName}</strong>
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#94a3b8", fontSize: "12px" }}>
                      <MapPin size={14} color="#38bdf8" />
                      <span>
                        Outlet Address: <strong style={{ color: "#f1f5f9" }}>{storeAddress}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="details-stock">
              <CheckCircle size={18} />
              {product.stock > 0
                ? `${product.stock} ${product.unit} available`
                : "Currently out of stock"}
            </div>

            <div className="quantity-section">
              <label>Quantity</label>

              <div className="quantity-control">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={17} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>

            <div className="details-total">
              Total: <strong>₹{price * quantity}</strong>
            </div>

            <div className="details-actions-row">
              <button
                type="button"
                className={`add-cart-btn details-add-btn ${added ? "added" : ""}`}
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || adding}
              >
                {added ? <Check size={19} /> : <ShoppingCart size={19} />}
                {adding ? "Adding..." : added ? "Added to Cart" : "Add to Cart"}
              </button>

              {added && (
                <Link to="/cart" className="secondary-btn">
                  View Cart
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default ProductDetails;
