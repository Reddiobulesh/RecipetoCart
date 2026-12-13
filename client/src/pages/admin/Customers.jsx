import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Eye,
  X,
  UserCheck,
  UserX,
} from "lucide-react";

import api from "../../services/api";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/customers");

      setCustomers(response.data.customers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const toggleStatus = async (customerId) => {
    try {
      setTogglingId(customerId);
      setError("");
      setMessage("");

      const response = await api.put(`/admin/customers/${customerId}/status`);
      const updated = response.data.customer;

      setCustomers((prev) =>
        prev.map((c) => (c._id === customerId ? updated : c)),
      );

      if (selectedCustomer?._id === customerId) {
        setSelectedCustomer(updated);
      }

      setMessage(response.data.message || "Customer status updated.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update customer status.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const query = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(query) ||
      customer.email?.toLowerCase().includes(query) ||
      customer.phone?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="admin-products-page">
      <div className="admin-page-heading animate-fade-up">
        <div>
          <span className="section-tag">USER MANAGEMENT</span>
          <h1>Customers</h1>
          <p>View and manage registered customer information.</p>
        </div>

        <button
          type="button"
          className="admin-add-btn"
          onClick={fetchCustomers}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      {message && <div className="inventory-success-message">{message}</div>}
      {error && <div className="admin-error-message">{error}</div>}

      <div className="admin-products-toolbar">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <span className="admin-product-count">
          {filteredCustomers.length} Customers
        </span>
      </div>

      {loading ? (
        <p className="admin-loading">Loading customers...</p>
      ) : filteredCustomers.length === 0 ? (
        <div className="admin-no-products">
          <Users size={45} />
          <h3>No customers found</h3>
          <p>Registered customers will appear here.</p>
        </div>
      ) : (
        <div className="admin-products-table-card animate-fade-up">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>
                      <div className="admin-customer-cell">
                        <div className="admin-customer-avatar">
                          {customer.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <strong>{customer.name}</strong>
                      </div>
                    </td>

                    <td>{customer.email}</td>

                    <td>{customer.phone || "Not provided"}</td>

                    <td>
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <span
                        className={
                          customer.isActive
                            ? "admin-stock-normal"
                            : "admin-stock-low"
                        }
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          type="button"
                          className="admin-edit-btn"
                          title="View customer details"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          className={
                            customer.isActive
                              ? "admin-delete-btn"
                              : "admin-restore-btn"
                          }
                          title={
                            customer.isActive
                              ? "Deactivate customer"
                              : "Activate customer"
                          }
                          disabled={togglingId === customer._id}
                          onClick={() => toggleStatus(customer._id)}
                        >
                          {customer.isActive ? (
                            <UserX size={16} />
                          ) : (
                            <UserCheck size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="admin-product-modal admin-customer-dialog animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <h2>Customer Details</h2>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-customer-profile-card">
              <div className="admin-customer-large-avatar">
                {selectedCustomer.name?.charAt(0).toUpperCase() || "U"}
              </div>

              <h3>{selectedCustomer.name}</h3>
              <span>Customer Account</span>
            </div>

            <div className="admin-order-detail-section">
              <h3>Personal Information</h3>

              <p>
                <strong>Email:</strong> {selectedCustomer.email}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {selectedCustomer.phone || "Not provided"}
              </p>

              <p>
                <strong>Account Status:</strong>{" "}
                {selectedCustomer.isActive ? "Active" : "Inactive"}
              </p>

              <p>
                <strong>Joined:</strong>{" "}
                {selectedCustomer.createdAt
                  ? new Date(selectedCustomer.createdAt).toLocaleString()
                  : "Not available"}
              </p>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-cancel-btn"
                onClick={() => toggleStatus(selectedCustomer._id)}
                disabled={togglingId === selectedCustomer._id}
              >
                {selectedCustomer.isActive
                  ? "Deactivate Account"
                  : "Activate Account"}
              </button>

              <button
                type="button"
                className="admin-save-btn"
                onClick={() => setSelectedCustomer(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
