import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Boxes,
  Tags,
  ShoppingBag,
  Truck,
  Users,
  Store,
  LogOut,
  ChefHat,
  PanelLeftClose,
  PanelLeftOpen,
  UtensilsCrossed,
  ShoppingBasket,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";

const AdminSidebar = ({ onClose, collapsed = false, onToggleCollapse }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      title: "Inventory",
      path: "/admin/inventory",
      icon: Boxes,
    },
    {
      title: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      title: "Orders",
      path: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      title: "Deliveries",
      path: "/admin/deliveries",
      icon: Truck,
    },
    {
      title: "Restaurants",
      path: "/admin/restaurants",
      icon: UtensilsCrossed,
    },
    {
      title: "Grocery Shops",
      path: "/admin/shops",
      icon: ShoppingBasket,
    },
    {
      title: "Customers",
      path: "/admin/customers",
      icon: Users,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className={`admin-sidebar ${collapsed ? "sidebar-collapsed-inner" : ""}`}>
      <div className="admin-sidebar-brand" style={{ justifyContent: collapsed ? "center" : "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
          <div className="admin-brand-icon">
            <ChefHat size={24} />
          </div>

          {!collapsed && (
            <div>
              <h2>Recipe-to-Cart</h2>
              <span>ADMIN PANEL</span>
            </div>
          )}
        </div>

        {/* Desktop Collapse / Expand Button */}
        {onToggleCollapse && (
          <button
            type="button"
            className="admin-collapse-toggle-btn"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            style={{
              background: "rgba(0, 240, 255, 0.08)",
              border: "1px solid rgba(0, 240, 255, 0.2)",
              color: "#00f0ff",
              borderRadius: "8px",
              padding: "6px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: collapsed ? "0" : "auto",
            }}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        )}

        {/* Mobile close */}
        {onClose && (
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={20} />
          </button>
        )}
      </div>

      {!collapsed && <div className="admin-sidebar-label">MAIN MENU</div>}

      <nav className="admin-sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
              className={({ isActive }) =>
                `admin-sidebar-link ${isActive ? "active" : ""} ${collapsed ? "link-collapsed" : ""}`
              }
              title={collapsed ? item.title : undefined}
              onClick={onClose}
            >
              <Icon size={19} />
              {!collapsed && <span>{item.title}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="admin-sidebar-bottom">
        <NavLink
          to="/"
          className={`admin-sidebar-link ${collapsed ? "link-collapsed" : ""}`}
          title={collapsed ? "Visit Website" : undefined}
        >
          <Store size={19} />
          {!collapsed && <span>Visit Website</span>}
        </NavLink>

        <button
          type="button"
          className={`admin-sidebar-link admin-logout-btn ${collapsed ? "link-collapsed" : ""}`}
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut size={19} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
