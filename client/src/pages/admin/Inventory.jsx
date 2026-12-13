
import { useEffect, useState } from "react";
import {
  Package,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import api from "../../services/api";

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [newStock, setNewStock] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products");
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleUpdateStock = async (productId) => {
    const stock = Number(newStock);

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Please enter a valid stock quantity.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const product = products.find(
        (item) => item._id === productId
      );

      if (!product) return;

      await api.put(`/products/${productId}`, {
        stock,
      });

      setProducts((previousProducts) =>
        previousProducts.map((item) =>
          item._id === productId
            ? { ...item, stock }
            : item
        )
      );

      setMessage("Stock quantity updated successfully.");
      setEditingId(null);
      setNewStock("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update stock quantity."
      );
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockCount = products.filter(
    (product) => product.stock <= 5
  ).length;

  const outOfStockCount = products.filter(
    (product) => product.stock === 0
  ).length;

  const getStockStatus = (stock) => {
    if (stock === 0) {
      return {
        label: "Out of Stock",
        className: "inventory-out",
        icon: XCircle,
      };
    }

    if (stock <= 5) {
      return {
        label: "Low Stock",
        className: "inventory-low",
        icon: AlertTriangle,
      };
    }

    return {
      label: "In Stock",
      className: "inventory-available",
      icon: CheckCircle,
    };
  };

  return (
    <div className="admin-inventory-page">
      <div className="admin-dashboard-heading">
        <div>
          <span className="section-tag">
            PRODUCT MANAGEMENT
          </span>

          <h1>Inventory Management</h1>

          <p>Monitor and update your product stock levels.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchProducts}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="inventory-summary">
        <div className="inventory-summary-card">
          <Package size={23} />
          <div>
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="inventory-summary-card">
          <AlertTriangle size={23} />
          <div>
            <p>Low Stock</p>
            <h2>{lowStockCount}</h2>
          </div>
        </div>

        <div className="inventory-summary-card">
          <XCircle size={23} />
          <div>
            <p>Out of Stock</p>
            <h2>{outOfStockCount}</h2>
          </div>
        </div>
      </section>

      <div className="inventory-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && (
        <p className="inventory-success-message">
          {message}
        </p>
      )}

      {error && (
        <div className="admin-error-message">
          {error}
          <button onClick={fetchProducts}>Try Again</button>
        </div>
      )}

      {loading ? (
        <p className="admin-loading">
          Loading inventory...
        </p>
      ) : filteredProducts.length === 0 ? (
        <p className="admin-empty-message">
          No products found.
        </p>
      ) : (
        <div className="inventory-table-wrapper">
          <table className="admin-table inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Current Stock</th>
                <th>Status</th>
                <th>Update Stock</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const status = getStockStatus(product.stock);
                const StatusIcon = status.icon;

                return (
                  <tr key={product._id}>
                    <td>
                      <div className="inventory-product">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                          />
                        ) : (
                          <div className="inventory-product-placeholder">
                            <Package size={20} />
                          </div>
                        )}

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>
                      {product.category?.name || "Uncategorized"}
                    </td>

                    <td>
                      ₹{Number(product.price || 0).toFixed(2)}
                    </td>

                    <td>
                      {product.stock} {product.unit}
                    </td>

                    <td>
                      <span
                        className={`inventory-status ${status.className}`}
                      >
                        <StatusIcon size={14} />
                        {status.label}
                      </span>
                    </td>

                    <td>
                      {editingId === product._id ? (
                        <div className="inventory-edit">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={newStock}
                            onChange={(e) =>
                              setNewStock(e.target.value)
                            }
                            aria-label={`New stock for ${product.name}`}
                          />

                          <button
                            onClick={() =>
                              handleUpdateStock(product._id)
                            }
                          >
                            Save
                          </button>

                          <button
                            className="inventory-cancel-btn"
                            onClick={() => {
                              setEditingId(null);
                              setNewStock("");
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="inventory-edit-btn"
                          onClick={() => {
                            setEditingId(product._id);
                            setNewStock(String(product.stock));
                          }}
                        >
                          Edit Stock
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Inventory;
