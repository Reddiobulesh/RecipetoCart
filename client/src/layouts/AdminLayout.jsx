import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";

import AdminSidebar from "../pages/admin/AdminSidebar";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`admin-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      {/* MOBILE MENU BUTTON */}
      <button
        className="admin-mobile-menu"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open admin menu"
      >
        <Menu size={23} />
      </button>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <div
        className={`admin-sidebar-container ${
          sidebarOpen ? "sidebar-open" : ""
        } ${collapsed ? "collapsed" : ""}`}
      >
        <AdminSidebar
          onClose={() => setSidebarOpen(false)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
      </div>

      {/* MAIN CONTENT */}
      <main className={`admin-main-content ${collapsed ? "content-expanded" : ""}`}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
