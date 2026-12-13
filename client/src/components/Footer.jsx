import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Sparkles,
  ArrowRight,
  Send,
  CheckCircle,
  ShieldCheck,
  Zap,
  Radio,
  ChefHat
} from "lucide-react";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="cyber-global-footer">
      {/* GLOWING TOP ACCENT STRIP */}
      <div className="footer-neon-top-strip" aria-hidden="true" />

      {/* AMBIENT BACKGROUND GLOWS */}
      <div className="footer-ambient-glow glow-pink" aria-hidden="true" />
      <div className="footer-ambient-glow glow-cyan" aria-hidden="true" />

      <div className="footer-main-container">
        {/* ROW 1: BRAND SHOWCASE & LIVE STATUS BANNER */}
        <div className="footer-brand-banner">
          <div className="footer-brand-col">
            <Link to="/" className="footer-logo">
              <span className="logo-bowl-icon">🍜</span>
              <span className="logo-text-neon">
                NEON<span className="text-orange">RAMEN</span>
                <span className="logo-cart-sub">CART</span>
              </span>
            </Link>
            <p className="footer-brand-tagline">
              Autonomous gourmet ramen food carts serving artisan broth bowls and AI-curated recipes.
              Order online, track our carts in real-time, or generate custom meals with Gemini 3.8 AI.
            </p>
          </div>

          <div className="footer-status-pill-box">
            <div className="footer-live-beacon">
              <span className="beacon-ping" />
              <Radio size={16} className="text-neon-cyan" />
              <div className="beacon-text">
                <span className="beacon-title">3 FOOD CARTS ACTIVE & COOKING</span>
                <span className="beacon-sub">Live Broth Boiling · Express Pickup Ready</span>
              </div>
            </div>
            <Link to="/products" className="footer-quick-order-btn">
              Order Pickup <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* ROW 2: 4-COLUMN COMPREHENSIVE SITEMAP */}
        <div className="footer-columns-grid">
          {/* COLUMN 1: MENU & CART NAVIGATION */}
          <div className="footer-col">
            <h4 className="footer-col-title">
              <span className="title-slash">//</span> EXPLORE MENU
            </h4>
            <ul className="footer-nav-list">
              <li>
                <Link to="/products">🍜 Signature Ramen Bowls</Link>
              </li>
              <li>
                <Link to="/products?category=Spices%20%26%20Sauces">🌶️ Secret Sauces & Chili Oils</Link>
              </li>
              <li>
                <Link to="/products?category=Vegetables">🥦 Farm-Fresh Veggies</Link>
              </li>
              <li>
                <Link to="/products?category=Non-Veg%20%26%20Meats">🍗 Chashu & Protein Cuts</Link>
              </li>
              <li>
                <Link to="/products?category=Grains%20%26%20Noodles">🌾 Hand-Pulled Noodles</Link>
              </li>
              <li>
                <Link to="/products">✨ View All 20+ Ingredients</Link>
              </li>
            </ul>
          </div>

          {/* COLUMN 2: AI RECIPES & SMART TOOLS */}
          <div className="footer-col">
            <h4 className="footer-col-title">
              <span className="title-slash">//</span> AI KITCHEN TOOLS
            </h4>
            <ul className="footer-nav-list">
              <li>
                <Link to="/recipes/generate" className="highlight-link">
                  <Sparkles size={14} className="text-neon-pink" /> AI Recipe Generator
                </Link>
              </li>
              <li>
                <Link to="/ingredient-matching">
                  <ChefHat size={14} className="text-neon-cyan" /> Match Ingredients to Dish
                </Link>
              </li>
              <li>
                <Link to="/recipes">📖 Community Recipe Book</Link>
              </li>
              <li>
                <Link to="/orders">📦 Real-Time Order Tracking</Link>
              </li>
              <li>
                <Link to="/cart">🛒 Smart Shopping Cart</Link>
              </li>
              <li>
                <Link to="/profile">👤 Chef Profile & Dietary Prefs</Link>
              </li>
            </ul>
          </div>

          {/* COLUMN 3: CART LOCATIONS & SERVICE HOURS */}
          <div className="footer-col">
            <h4 className="footer-col-title">
              <span className="title-slash">//</span> CART LOCATIONS
            </h4>
            <div className="footer-locations-list">
              <div className="location-item">
                <div className="loc-header">
                  <MapPin size={14} className="text-neon-cyan" />
                  <strong>Riverside Cart (Dock 4)</strong>
                </div>
                <p>Riverside Promenade · Open 11:00 AM - 1:00 AM</p>
              </div>

              <div className="location-item">
                <div className="loc-header">
                  <MapPin size={14} className="text-orange" />
                  <strong>Central Metro Hub</strong>
                </div>
                <p>Platform 2 South Exit · Open 10:00 AM - 12:00 AM</p>
              </div>

              <div className="location-item">
                <div className="loc-header">
                  <MapPin size={14} className="text-neon-pink" />
                  <strong>Tech Park Station</strong>
                </div>
                <p>Cyber Gateway Tower B · Open 12:00 PM - 2:00 AM</p>
              </div>

              <div className="footer-contact-mini">
                <div className="contact-row">
                  <Phone size={13} className="text-neon-cyan" />
                  <span>Hotline: +1 (800) 555-RAMEN</span>
                </div>
                <div className="contact-row">
                  <Mail size={13} className="text-orange" />
                  <span>support@recipetocart.io</span>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 4: SECRET RECIPES NEWSLETTER */}
          <div className="footer-col newsletter-col">
            <h4 className="footer-col-title">
              <span className="title-slash">//</span> NEON CLUB & PROMOS
            </h4>
            <p className="newsletter-desc">
              Subscribe for midnight secret menu drops, AI recipe updates, and an instant 15% discount voucher.
            </p>

            {subscribed ? (
              <div className="newsletter-success-box animate-fade-up">
                <CheckCircle size={18} className="text-neon-cyan" />
                <div>
                  <strong>You're in the Club!</strong>
                  <p>Use code <span className="coupon-code">NEONRAMEN15</span> for 15% off.</p>
                </div>
              </div>
            ) : (
              <form className="footer-newsletter-form" onSubmit={handleSubscribe}>
                <div className="newsletter-input-wrap">
                  <Mail size={16} className="newsletter-input-icon" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="newsletter-submit-btn">
                  <span>Claim 15%</span>
                  <Send size={14} />
                </button>
              </form>
            )}

            <div className="newsletter-trust-tags">
              <span className="trust-tag">
                <ShieldCheck size={13} /> 100% Organic Ingredients
              </span>
              <span className="trust-tag">
                <Zap size={13} /> 15-Min Express Pickup
              </span>
            </div>
          </div>
        </div>

        {/* ROW 3: SYSTEM TELEMETRY & COPYRIGHT STRIP */}
        <div className="footer-bottom-strip">
          <div className="footer-telemetry-left">
            <span className="telemetry-node">
              <span className="telemetry-dot" /> SYSTEM V3.8 ONLINE
            </span>
            <span className="telemetry-node">AI ENGINE: GOOGLE GEMINI 3.8</span>
            <span className="telemetry-node">GPS TELEMETRY: 12 SATS LOCKED</span>
          </div>

          <div className="footer-copyright-center">
            © {new Date().getFullYear()} <strong>NEON RAMEN CART / RECIPE TO CART</strong>. All rights reserved.
          </div>

          <div className="footer-social-links">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-pill" title="GitHub">
              GH
            </a>
            <a href="https://discord.com" target="_blank" rel="noopener noreferrer" className="social-pill" title="Discord">
              DC
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-pill" title="Instagram">
              IG
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-pill" title="X / Twitter">
              X
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
