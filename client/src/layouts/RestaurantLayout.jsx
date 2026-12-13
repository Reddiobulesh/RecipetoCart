import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, UtensilsCrossed, ShoppingBag, User,
  LogOut, ChefHat, Menu, X, Bell
} from "lucide-react";

const NAV_LINKS = [
  { to: "/restaurant/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
  { to: "/restaurant/menu", icon: <UtensilsCrossed size={18} />, label: "Menu / Products" },
  { to: "/restaurant/orders", icon: <ShoppingBag size={18} />, label: "Orders" },
  { to: "/restaurant/profile", icon: <User size={18} />, label: "Profile" },
];

const RestaurantLayout = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/restaurant/login");
  };

  return (
    <div className="rest-layout">
      {/* SIDEBAR */}
      <aside className={`rest-sidebar ${sidebarOpen ? "rest-sidebar-open" : ""}`}>
        <div className="rest-sidebar-header">
          <div className="rest-sidebar-logo">
            <ChefHat size={28} />
            <span>Restaurant</span>
          </div>
          <button className="rest-sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {user && (
          <div className="rest-sidebar-user">
            <div className="rest-sidebar-avatar"><ChefHat size={22} /></div>
            <div>
              <p className="rest-sidebar-name">{user.restaurantName || user.name}</p>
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
        <header className="rest-topbar">
          <button className="rest-menu-toggle" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="rest-topbar-title">
            <ChefHat size={20} />
            <span>Neon Ramen — Restaurant Dashboard</span>
          </div>
          <div className="rest-topbar-right">
            <span className="rest-topbar-name">{user?.restaurantName || user?.name || "Restaurant"}</span>
          </div>
        </header>

        <main className="rest-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default RestaurantLayout;
