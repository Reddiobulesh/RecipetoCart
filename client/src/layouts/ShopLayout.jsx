import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ShoppingBag, User, LogOut,
  ShoppingBasket, Package, Layers, Menu, X
} from "lucide-react";

const NAV_LINKS = [
  { to: "/shop/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard & Sales" },
  { to: "/shop/products", icon: <Package size={18} />, label: "Grocery & Stock" },
  { to: "/shop/categories", icon: <Layers size={18} />, label: "Categories" },
  { to: "/shop/orders", icon: <ShoppingBag size={18} />, label: "Customer Orders" },
  { to: "/shop/profile", icon: <User size={18} />, label: "Shop Profile" },
];

const ShopLayout = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/shop/login");
  };

  return (
    <div className="rest-layout">
      {/* SIDEBAR */}
      <aside className={`rest-sidebar ${sidebarOpen ? "rest-sidebar-open" : ""}`} style={{ borderRightColor: "rgba(0, 240, 255, 0.25)" }}>
        <div className="rest-sidebar-header">
          <div className="rest-sidebar-logo" style={{ color: "#00f0ff" }}>
            <ShoppingBasket size={28} />
            <span>Grocery Mart</span>
          </div>
          <button className="rest-sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {user && (
          <div className="rest-sidebar-user" style={{ background: "rgba(0, 240, 255, 0.05)" }}>
            <div className="rest-sidebar-avatar" style={{ background: "rgba(0, 240, 255, 0.15)", borderColor: "rgba(0, 240, 255, 0.4)", color: "#00f0ff" }}>
              <ShoppingBasket size={22} />
            </div>
            <div>
              <p className="rest-sidebar-name">{user.shopName || user.name}</p>
              <p className="rest-sidebar-email">{user.email}</p>
            </div>
          </div>
        )}

        <nav className="rest-sidebar-nav">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `rest-nav-link ${isActive ? "rest-nav-active" : ""}`}
              style={({ isActive }) => isActive ? {
                background: "linear-gradient(90deg, rgba(0, 240, 255, 0.25), rgba(0, 119, 255, 0.15))",
                borderLeftColor: "#00f0ff",
                boxShadow: "0 0 15px rgba(0, 240, 255, 0.2)"
              } : {}}
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="rest-sidebar-footer">
          <button className="rest-logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* OVERLAY */}
      {sidebarOpen && (
        <div className="rest-sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* MAIN CONTENT */}
      <div className="rest-main">
        <header className="rest-topbar" style={{ borderBottomColor: "rgba(0, 240, 255, 0.2)" }}>
          <button className="rest-menu-toggle" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="rest-topbar-title" style={{ color: "#00f0ff" }}>
            <ShoppingBasket size={20} />
            <span>Neon Cart — Grocery Shop Portal</span>
          </div>
          <div className="rest-topbar-right">
            <span className="rest-topbar-name">{user?.shopName || user?.name || "Grocery Store"}</span>
          </div>
        </header>

        <main className="rest-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ShopLayout;
