import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  ShoppingCart,
  Check,
  ArrowUpDown,
  PackageOpen,
  X,
  MapPin,
  Clock,
  Store,
  Navigation,
  ChefHat,
  ShoppingBasket,
  ChevronDown,
  ListChecks,
} from "lucide-react";
import placeholderImg from "../../assets/real_image.png";
import Navbar from "./Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useLocation } from "../../context/useLocation";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const { calculateDistanceAndEta, currentPlace } = useLocation();

  const [products, setProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState(
    searchParams.get("partner") || null,
  );
  const [selectedPartnerName, setSelectedPartnerName] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null); // "restaurants" | "shops" | null
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all",
  );
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState("");
  const [addedId, setAddedId] = useState("");
  const [message, setMessage] = useState("");

  const dropdownRef = useRef(null);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setSelectedCategory(searchParams.get("category") || "all");
    const partnerParam = searchParams.get("partner");
    if (partnerParam) {
      setSelectedPartnerId(partnerParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedPartnerId && partners.length > 0 && !selectedPartnerName) {
      const matched = partners.find(
        (p) => String(p.id || p._id) === String(selectedPartnerId),
      );
      if (matched) setSelectedPartnerName(matched.name);
    }
  }, [selectedPartnerId, partners, selectedPartnerName]);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          api.get("/products"),
          api.get("/categories"),
        ]);
        setProducts(prodRes.data.products || []);
        setCategories(catRes.data.categories || []);
      } catch (err) {
        setMessage(
          err.response?.data?.message || "Failed to load products catalog.",
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchPartners = async () => {
      try {
        const res = await api.get("/products/stores");
        setPartners(res.data.stores || []);
      } catch (err) {
        console.error("Failed to fetch partners", err);
      }
    };

    fetchCatalog();
    fetchPartners();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const restaurants = partners.filter(
    (p) => p.role === "restaurant" || p.type === "restaurant",
  );
  const shops = partners.filter(
    (p) => p.role === "shop" || p.type === "shop",
  );

  const handlePartnerSelect = (partner) => {
    const pid = String(partner.id || partner._id);
    setSelectedPartnerId(pid);
    setSelectedPartnerName(partner.name);
    setSearch("");
    setSelectedCategory("all");
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("partner", pid);
    nextParams.delete("search");
    nextParams.delete("category");
    setSearchParams(nextParams, { replace: true });
    setOpenDropdown(null);
  };

  const handleClearPartner = () => {
    setSelectedPartnerId(null);
    setSelectedPartnerName("");
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("partner");
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value === "all") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", value);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const catQuery = selectedCategory.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.category?.name?.toLowerCase().includes(query);

      const matchesCategory =
        catQuery === "all" ||
        product.category?._id === selectedCategory ||
        product.category?.name?.toLowerCase() === catQuery;

      const ownerId = product.owner?._id || product.owner?.id || product.owner;
      const matchesPartner =
        !selectedPartnerId ||
        (ownerId && String(ownerId) === String(selectedPartnerId));

      return matchesSearch && matchesCategory && matchesPartner;
    });

    return [...filtered].sort((a, b) => {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;
      if (sortBy === "price-asc") return priceA - priceB;
      if (sortBy === "price-desc") return priceB - priceA;
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [products, search, selectedCategory, sortBy, selectedPartnerId]);

  const handleAddToCart = async (product) => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setAddingId(product._id);
      setMessage("");
      await api.post("/cart/add", {
        productId: product._id,
        quantity: 1,
      });
      await refreshCart();
      setAddedId(product._id);
      setMessage(`"${product.name}" added to your cart.`);
      setTimeout(() => setAddedId(""), 1600);
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to add product to cart.",
      );
    } finally {
      setAddingId("");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSortBy("newest");
    setSelectedPartnerId(null);
    setSelectedPartnerName("");
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      <Navbar />

      <main className="products-page">
        <div className="products-heading animate-fade-up">
          <span className="section-tag">FRESH GROCERY STORE</span>
          <h1>Explore All Products</h1>
          <p>
            Farm-fresh produce, dairy, grains, and spices delivered straight to
            your kitchen.
          </p>
        </div>

        {message && (
          <div className="products-message animate-fade-up">
            <div className="products-message-text">
              <span>{message}</span>
              <Link to="/cart" className="products-message-link">
                View Cart →
              </Link>
            </div>
            <button type="button" onClick={() => setMessage("")} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        {/* PARTNER SELECTOR: Restaurants & Shops */}
        {partners.length > 0 && (
          <div className="partner-selector-bar" ref={dropdownRef}>
            {/* Restaurants button */}
            <div className="partner-dropdown-wrap">
              <button
                type="button"
                className={`partner-type-btn restaurant-btn ${openDropdown === "restaurants" ? "open" : ""}`}
                onClick={() =>
                  setOpenDropdown(
                    openDropdown === "restaurants" ? null : "restaurants",
                  )
                }
              >
                <ChefHat size={16} />
                <span>Restaurants</span>
                {restaurants.length > 0 && (
                  <span className="partner-count">{restaurants.length}</span>
                )}
                <ChevronDown size={14} className={`chevron ${openDropdown === "restaurants" ? "rotate" : ""}`} />
              </button>

              {openDropdown === "restaurants" && (
                <div className="partner-dropdown">
                  <p className="partner-dropdown-label">🍽️ Select a Restaurant</p>
                  {restaurants.length === 0 ? (
                    <p className="partner-dropdown-empty">No restaurants available</p>
                  ) : (
                    restaurants.map((r) => {
                      const pid = String(r.id || r._id);
                      const isActive = String(selectedPartnerId || "") === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          className={`partner-dropdown-item ${isActive ? "active" : ""}`}
                          onClick={() => handlePartnerSelect(r)}
                        >
                          <div className="partner-item-info">
                            <span className="partner-item-name">{r.name}</span>
                            {r.address && (
                              <span className="partner-item-addr">
                                <MapPin size={11} /> {r.address} ({r.productCount ?? 0} items)
                              </span>
                            )}
                          </div>
                          <span className="partner-list-btn">
                            <ListChecks size={13} /> List of Items
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Shops button */}
            <div className="partner-dropdown-wrap">
              <button
                type="button"
                className={`partner-type-btn shop-btn ${openDropdown === "shops" ? "open" : ""}`}
                onClick={() =>
                  setOpenDropdown(openDropdown === "shops" ? null : "shops")
                }
              >
                <ShoppingBasket size={16} />
                <span>Shops</span>
                {shops.length > 0 && (
                  <span className="partner-count shop">{shops.length}</span>
                )}
                <ChevronDown size={14} className={`chevron ${openDropdown === "shops" ? "rotate" : ""}`} />
              </button>

              {openDropdown === "shops" && (
                <div className="partner-dropdown">
                  <p className="partner-dropdown-label">🛒 Select a Shop</p>
                  {shops.length === 0 ? (
                    <p className="partner-dropdown-empty">No shops available</p>
                  ) : (
                    shops.map((s) => {
                      const pid = String(s.id || s._id);
                      const isActive = String(selectedPartnerId || "") === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          className={`partner-dropdown-item ${isActive ? "active" : ""}`}
                          onClick={() => handlePartnerSelect(s)}
                        >
                          <div className="partner-item-info">
                            <span className="partner-item-name">{s.name}</span>
                            {s.address && (
                              <span className="partner-item-addr">
                                <MapPin size={11} /> {s.address} ({s.productCount ?? 0} items)
                              </span>
                            )}
                          </div>
                          <span className="partner-list-btn shop">
                            <ListChecks size={13} /> List of Items
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Active filter badge */}
            {selectedPartnerName && (
              <div className="partner-active-badge">
                <Store size={13} />
                <span>{selectedPartnerName}</span>
                <button
                  type="button"
                  onClick={handleClearPartner}
                  aria-label="Clear partner filter"
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* SEARCH & FILTER TOOLBAR */}
        <div className="products-toolbar">
          <div className="product-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search fresh ingredients, spices, grains..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => handleSearchChange("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="products-filters-group">
            <div className="category-filter">
              <Filter size={17} />
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="category-filter">
              <ArrowUpDown size={17} />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="category-pills">
            <button
              type="button"
              className={`category-pill ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => handleCategoryChange("all")}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat._id}
                className={`category-pill ${
                  selectedCategory.toLowerCase() === cat.name.toLowerCase() ||
                  selectedCategory === cat._id
                    ? "active"
                    : ""
                }`}
                onClick={() => handleCategoryChange(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        <p className="products-count">
          Showing {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "product" : "products"}
          {selectedPartnerName && (
            <span className="products-count-partner"> from {selectedPartnerName}</span>
          )}
        </p>

        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <div className="product-skeleton" key={item} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-products animate-fade-up">
            <PackageOpen size={52} />
            <h2>No products match your filter</h2>
            <p>Try clearing your search or selecting another category.</p>
            <button type="button" className="primary-btn" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="product-grid">
            {filteredProducts.map((product, index) => {
              const price = product.discountPrice ?? product.price;
              const isAdded = addedId === product._id;

              return (
                <article
                  className="product-card animate-fade-up"
                  style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
                  key={product._id}
                >
                  <Link
                    to={`/products/${product._id}`}
                    className="product-image-link"
                  >
                    <div className="product-image">
                      <img
                        src={
                          product.image ||
                          placeholderImg ||
                          "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800"
                        }
                        alt={product.name}
                      />
                      {product.discountPrice != null && (
                        <span className="discount-badge">
                          {Math.round(
                            ((product.price - product.discountPrice) /
                              product.price) *
                              100,
                          )}
                          % OFF
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="product-details">
                    {(() => {
                      const locInfo = calculateDistanceAndEta(product.owner, product.preparationTime);
                      const isShop = product.owner?.role === "shop" || Boolean(product.owner?.shopName);
                      const storeName = isShop
                        ? product.owner?.shopName || "Grocery Mart"
                        : product.owner?.restaurantName || "Kitchen Partner";
                      const storeAddress = isShop
                        ? product.owner?.shopAddress || locInfo.storeAddress
                        : product.owner?.restaurantAddress || locInfo.storeAddress;

                      return (
                        <>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                            <span className="product-category">
                              {product.category?.name || "Grocery"}
                            </span>
                            <span
                              style={{
                                fontSize: "11px",
                                color: isShop ? "#00f0ff" : "#ff7a00",
                                fontWeight: "700",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                background: isShop ? "rgba(0, 240, 255, 0.08)" : "rgba(255, 122, 0, 0.08)",
                                padding: "2px 6px",
                                borderRadius: "4px",
                              }}
                            >
                              <Store size={11} />
                              {storeName.length > 16 ? storeName.slice(0, 16) + "â€¦" : storeName}
                            </span>
                          </div>

                          <Link to={`/products/${product._id}`}>
                            <h3>{product.name}</h3>
                          </Link>

                          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#94a3b8", margin: "3px 0" }}>
                            <MapPin size={11} color="#38bdf8" />
                            <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                              Outlet: <strong style={{ color: "#e2e8f0" }}>{storeAddress}</strong>
                            </span>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              margin: "6px 0",
                              padding: "6px 8px",
                              borderRadius: "8px",
                              background: "rgba(0, 240, 255, 0.06)",
                              border: "1px solid rgba(0, 240, 255, 0.16)",
                              fontSize: "11px",
                              color: "#f1f5f9",
                            }}
                          >
                            <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "#00f0ff", fontWeight: "600" }}>
                              <Navigation size={11} /> {locInfo.distanceKm.toFixed(1)} km from {currentPlace.label}
                            </span>
                            <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "#ff7a00", fontWeight: "700" }}>
                              <Clock size={11} /> {locInfo.etaMinsText}
                            </span>
                          </div>
                        </>
                      );
                    })()}

                    <span className="product-unit">Per {product.unit}</span>

                    <div className="product-price">
                      <strong>â‚¹{price}</strong>
                      {product.discountPrice != null && (
                        <del>â‚¹{product.price}</del>
                      )}
                    </div>

                    <p
                      className={`stock-text ${
                        product.stock === 0
                          ? "stock-out"
                          : product.stock <= 5
                          ? "stock-low"
                          : ""
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of stock"
                        : product.stock <= 5
                        ? `Only ${product.stock} ${product.unit} left`
                        : `${product.stock} ${product.unit} available`}
                    </p>

                    <button
                      type="button"
                      className={`add-cart-btn ${isAdded ? "added" : ""}`}
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock <= 0 || addingId === product._id}
                    >
                      {isAdded ? (
                        <>
                          <Check size={17} /> Added!
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={17} />
                          {addingId === product._id ? "Adding..." : "Add to Cart"}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </>
  );
};

export default Products;

