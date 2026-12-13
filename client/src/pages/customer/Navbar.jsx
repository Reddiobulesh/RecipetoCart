import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  ShoppingBag,
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
  Flame,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useLocation } from "../../context/useLocation";
import LocationModal from "../../components/LocationModal";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const { currentPlace, openLocationModal } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/login");
  };

  return (
    <>
      <LocationModal />
      <nav className="navbar">
        {/* BRAND LOGO */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Link to="/" className="logo neon-brand" onClick={() => setMobileOpen(false)}>
            <span className="logo-cart-icon">
              <ShoppingBag size={22} className="cart-svg-neon" />
              <Flame size={12} className="cart-flame-neon" />
            </span>
            <div className="logo-text-group">
              <span className="logo-neon-title">NEON</span>
              <span className="logo-neon-sub">RECIPE CART</span>
            </div>
          </Link>

          {/* CUSTOMER LOCATION SELECTOR PILL */}
          <button
            type="button"
            onClick={openLocationModal}
            className="nav-location-pill"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 12px",
              background: "rgba(0, 240, 255, 0.08)",
              border: "1px solid rgba(0, 240, 255, 0.25)",
              borderRadius: "20px",
              color: "#f8fafc",
              fontSize: "12px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            title="Click to change your delivery location"
          >
            <MapPin size={13} color="#00f0ff" />
            <div style={{ textAlign: "left", lineHeight: 1.1 }}>
              <span style={{ fontSize: "9.5px", color: "#94a3b8", display: "block", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Deliver To
              </span>
              <strong style={{ fontSize: "12px", color: "#00f0ff" }}>
                {currentPlace.label}
              </strong>
            </div>
            <ChevronDown size={12} color="#94a3b8" />
          </button>
        </div>

      {/* NAV LINKS */}
      <div className={`nav-links ${mobileOpen ? "nav-links-open" : ""}`}>
        <NavLink to="/products" onClick={() => setMobileOpen(false)}>
          Menu
        </NavLink>
        <span className="nav-slash">//</span>
        <NavLink to="/recipes" onClick={() => setMobileOpen(false)}>
          Recipes
        </NavLink>
        <span className="nav-slash">//</span>
        <NavLink to="/about" onClick={() => setMobileOpen(false)}>
          Locations
        </NavLink>

        {user && (
          <>
            <span className="nav-slash">//</span>
            <NavLink to="/orders" onClick={() => setMobileOpen(false)}>
              My Orders
            </NavLink>
          </>
        )}

        {!user && (
          <NavLink to="/login" className="mobile-only-link" onClick={() => setMobileOpen(false)}>
            Sign In / Register
          </NavLink>
        )}

        {isAdmin && (
          <NavLink
            to="/admin/dashboard"
            className="nav-admin-pill"
            onClick={() => setMobileOpen(false)}
          >
            <ShieldCheck size={14} />
            Admin HUD
          </NavLink>
        )}


      </div>

      {/* STATUS BADGE & ACTIONS */}
      <div className="nav-actions">
        {/* Real-time Pickup Status */}
        <div className="nav-pickup-chip">
          <span className="pickup-pulse-dot" />
          <div className="pickup-info">
            <span className="pickup-label">Pickup</span>
            <span className="pickup-desc">Fresh bowls, fast</span>
          </div>
        </div>

        {/* Cart Link with Badge */}
        <Link
          to="/cart"
          className="nav-icon nav-cart-link"
          aria-label="Shopping cart"
        >
          <ShoppingCart size={20} />
          {totalItems > 0 && (
            <span className="nav-cart-badge">{totalItems}</span>
          )}
        </Link>

        {/* Action Button: Auth & Order Pickup */}
        {user ? (
          <div className="nav-user-cluster">
            <Link
              to="/profile"
              className="nav-profile-pill"
              title={user.name}
            >
              <User size={16} />
              <span>{user.name?.split(" ")[0]}</span>
            </Link>

            <button onClick={handleLogout} className="logout-btn" title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="nav-auth-cluster">
            <Link to="/login" className="nav-login-btn">
              <User size={16} />
              <span>Sign In</span>
            </Link>

            <Link to="/products" className="btn-neon-pink nav-order-btn">
              Order pickup <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Mobile Toggle */}
        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </nav>
  </>
  );
};

export default Navbar;
