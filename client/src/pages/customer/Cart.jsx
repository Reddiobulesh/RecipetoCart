import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../../services/api";
import { useCart } from "../../context/useCart";

const Cart = () => {
  const navigate = useNavigate();
  const { refreshCart } = useCart();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [message, setMessage] = useState("");

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/cart");
      setCart(response.data.cart || response.data);
      await refreshCart();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to load your cart. Please login.",
      );
    } finally {
      setLoading(false);
    }
  }, [refreshCart]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const items = cart?.items || [];

  const getProductPrice = (product) =>
    product?.discountPrice ?? product?.price ?? 0;

  const subtotal = items.reduce((total, item) => {
    return total + getProductPrice(item.product) * item.quantity;
  }, 0);

  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 500 ? 0 : 40;
  const totalAmount = subtotal + deliveryFee;

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      setUpdating(productId);
      await api.put(`/cart/update/${productId}`, { quantity });
      await fetchCart();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update quantity.");
    } finally {
      setUpdating("");
    }
  };

  const removeItem = async (productId) => {
    try {
      setUpdating(productId);
      await api.delete(`/cart/remove/${productId}`);
      await fetchCart();
      setMessage("Product removed from cart.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to remove product.");
    } finally {
      setUpdating("");
    }
  };

  const clearCart = async () => {
    try {
      setUpdating("clear");
      await api.delete("/cart/clear");
      await fetchCart();
      setMessage("Your cart has been cleared.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to clear cart.");
    } finally {
      setUpdating("");
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <p className="loading-text">Loading your shopping cart...</p>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="cart-page">
        <div className="cart-heading">
          <span className="section-tag">YOUR SHOPPING</span>
          <h1>Shopping Cart</h1>
          <p>Review your fresh ingredients before checkout.</p>
        </div>

        {message && (
          <div className="products-message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {items.length === 0 ? (
          <section className="empty-cart">
            <ShoppingCart size={65} />
            <h2>Your cart is empty!</h2>
            <p>Looks like you haven't added any products yet.</p>

            <Link to="/products" className="continue-shopping-btn">
              <ShoppingBag size={18} />
              Start Shopping
            </Link>
          </section>
        ) : (
          <section className="cart-layout">
            <div className="cart-items-section">
              <div className="cart-items-heading">
                <h2>Your Items ({items.length})</h2>

                <button
                  className="clear-cart-btn"
                  onClick={clearCart}
                  disabled={updating !== ""}
                >
                  <Trash2 size={16} />
                  Clear Cart
                </button>
              </div>

              {items.map((item) => {
                const product = item.product;

                if (!product) return null;

                const price = getProductPrice(product);

                return (
                  <article className="cart-item animate-fade-up" key={product._id}>
                    <Link to={`/products/${product._id}`}>
                      <img
                        src={
                          product.image ||
                          "https://placehold.co/150x150?text=Product"
                        }
                        alt={product.name}
                      />
                    </Link>

                    <div className="cart-item-details">
                      <Link to={`/products/${product._id}`}>
                        <h3>{product.name}</h3>
                      </Link>
                      <p>Per {product.unit}</p>

                      <strong>₹{price}</strong>

                      <div className="cart-quantity">
                        <button
                          onClick={() =>
                            updateQuantity(product._id, item.quantity - 1)
                          }
                          disabled={updating !== "" || item.quantity <= 1}
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(product._id, item.quantity + 1)
                          }
                          disabled={
                            updating !== "" || item.quantity >= product.stock
                          }
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-end">
                      <strong>₹{price * item.quantity}</strong>

                      <button
                        className="remove-item-btn"
                        onClick={() => removeItem(product._id)}
                        disabled={updating !== ""}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </article>
                );
              })}

              <Link to="/products" className="continue-link">
                <ArrowLeft size={17} />
                Continue Shopping
              </Link>
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{subtotal}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <strong>
                  {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                </strong>
              </div>

              <p className="delivery-note">
                {subtotal >= 500
                  ? "You qualify for free delivery!"
                  : "Free delivery on orders of ₹500 or more."}
              </p>

              <div className="summary-total">
                <span>Total Amount</span>
                <strong>₹{totalAmount}</strong>
              </div>

              <button
                className="checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
              </button>
            </aside>
          </section>
        )}
      </main>
    </>
  );
};

export default Cart;
