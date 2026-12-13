import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Package,
  ChefHat,
  ShoppingBag,
  IndianRupee,
  Clock,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

import api from "../../services/api";

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = useCallback(async (isManual = false) => {
    try {
      if (isManual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/dashboard/stats");

      setDashboard(response.data.stats || response.data);
      setLastUpdated(new Date());
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load dashboard information.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();

    const interval = setInterval(
      () => {
        fetchDashboard(true);
      },
      5 * 60 * 1000,
    );

    return () => clearInterval(interval);
  }, [fetchDashboard]);

  const stats = dashboard?.stats || dashboard || {};

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const cards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers ?? 0,
      icon: Users,
      color: "blue",
      to: "/admin/customers",
    },
    {
      title: "Total Products",
      value: stats.totalProducts ?? 0,
      icon: Package,
      color: "green",
      to: "/admin/products",
    },
    {
      title: "Total Recipes",
      value: stats.totalRecipes ?? 0,
      icon: ChefHat,
      color: "purple",
      to: "/recipes",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders ?? 0,
      icon: ShoppingBag,
      color: "orange",
      to: "/admin/orders",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: IndianRupee,
      color: "green",
      to: "/admin/orders",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders ?? 0,
      icon: Clock,
      color: "red",
      to: "/admin/deliveries",
    },
  ];

  const statusBreakdown = [
    { label: "Placed", count: stats.placedOrders ?? 0, cls: "status-placed" },
    { label: "Confirmed", count: stats.confirmedOrders ?? 0, cls: "status-confirmed" },
    { label: "Preparing", count: stats.preparingOrders ?? 0, cls: "status-preparing" },
    { label: "Out for Delivery", count: stats.outForDeliveryOrders ?? 0, cls: "status-out-for-delivery" },
    { label: "Delivered", count: stats.deliveredOrders ?? 0, cls: "status-delivered" },
    { label: "Cancelled", count: stats.cancelledOrders ?? 0, cls: "status-cancelled" },
  ];

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-heading animate-fade-up">
        <div>
          <span className="section-tag">ADMIN CONTROL PANEL</span>

          <h1>Dashboard Overview</h1>

          <p>Monitor your Recipe-to-Cart platform.</p>

          {lastUpdated && (
            <small className="dashboard-last-updated">
              Last updated: {lastUpdated.toLocaleTimeString("en-IN")}
            </small>
          )}
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={() => fetchDashboard(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "refresh-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="admin-error-message">
          {error}
          <button type="button" onClick={() => fetchDashboard(true)}>
            Try Again
          </button>
        </div>
      )}

      {!error && (
        <>
          <section className="admin-stats-grid">
            {cards.map((card, index) => {
              const Icon = card.icon;

              return (
                <Link
                  to={card.to}
                  className="admin-stat-card admin-stat-link animate-fade-up"
                  style={{ animationDelay: `${index * 55}ms` }}
                  key={card.title}
                >
                  <div className={`admin-stat-icon ${card.color}`}>
                    <Icon size={23} />
                  </div>

                  <div>
                    <p>{card.title}</p>
                    <h2>{card.value}</h2>
                  </div>
                </Link>
              );
            })}
          </section>

          <section className="admin-pipeline-strip animate-fade-up">
            {statusBreakdown.map((item) => (
              <div className="admin-pipeline-pill" key={item.label}>
                <span className={`dashboard-order-status ${item.cls}`}>
                  {item.label}
                </span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </section>

          <section className="admin-dashboard-sections">
            <div className="admin-dashboard-card animate-fade-up">
              <div className="admin-card-title-row">
                <h2>
                  <TrendingUp size={19} />
                  Recent Orders
                </h2>
                <Link to="/admin/orders" className="view-all">
                  View All <ArrowRight size={15} />
                </Link>
              </div>

              {stats.recentOrders?.length > 0 ? (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {stats.recentOrders.map((order) => (
                        <tr key={order._id}>
                          <td>#{order._id.slice(-8).toUpperCase()}</td>

                          <td>{order.user?.name || "Customer"}</td>

                          <td>{formatCurrency(order.totalAmount)}</td>

                          <td>
                            <span
                              className={`dashboard-order-status status-${order.orderStatus
                                ?.toLowerCase()
                                .replace(/\s+/g, "-")}`}
                            >
                              {order.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="admin-empty-message">
                  No recent orders available.
                </p>
              )}
            </div>

            <div className="admin-dashboard-card animate-fade-up">
              <div className="admin-card-title-row">
                <h2>
                  <AlertTriangle size={19} />
                  Low Stock Products
                </h2>
                <Link to="/admin/inventory" className="view-all">
                  Manage <ArrowRight size={15} />
                </Link>
              </div>

              {stats.lowStockProducts?.length > 0 ? (
                <div className="low-stock-list">
                  {stats.lowStockProducts.map((product) => (
                    <div className="low-stock-item" key={product._id}>
                      <div>
                        <strong>{product.name}</strong>
                        <p>{product.unit}</p>
                      </div>

                      <span>{product.stock} left</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="admin-empty-message">No low-stock products.</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
