import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  Sparkles,
  Check,
  MapPin,
  Clock,
  Plus,
  Flame,
  ChefHat,
  ChevronDown,
  Radio,
  Navigation,
  Store,
} from "lucide-react";
import Navbar from "./Navbar";
import RealTimeCartMap from "../../components/RealTimeCartMap";
import api from "../../services/api";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useLocation } from "../../context/useLocation";

const defaultCategories = [
  { name: "Ramen & Bowls", emoji: "🍜" },
  { name: "Non-Veg & Meats", emoji: "🍗" },
  { name: "Vegetables", emoji: "🥦" },
  { name: "Fruits", emoji: "🍎" },
  { name: "Dairy & Eggs", emoji: "🥛" },
  { name: "Grains & Noodles", emoji: "🌾" },
  { name: "Spices & Sauces", emoji: "🌶️" },
  { name: "Bakery", emoji: "🍞" },
];

const categoryEmojiMap = {
  "ramen & bowls": "🍜",
  "non-veg & meats": "🍗",
  "vegetables": "🥦",
  "fruits": "🍎",
  "dairy & eggs": "🥛",
  "grains & noodles": "🌾",
  "spices & sauces": "🌶️",
  "bakery": "🍞",
  "beverages": "🧃",
  "snacks": "🍿",
};

const defaultFallbackDishes = [
  {
    _id: "default-1",
    name: "Tonkotsu Ramen Bowl",
    description: "Rich 16-hour pork bone broth, tender chashu, seasoned ajitsuke egg, nori & scallions.",
    price: 349,
    discountPrice: 299,
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
    stock: 25,
  },
  {
    _id: "default-2",
    name: "Spicy Miso Ramen",
    description: "Fire-roasted red miso broth, spiced ground pork, sweet corn, wood ear mushrooms & chili oil.",
    price: 329,
    discountPrice: 279,
    image: "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=800&auto=format&fit=crop&q=80",
    stock: 18,
  },
  {
    _id: "default-3",
    name: "Crispy Tofu & Truffle Bowl",
    description: "Golden organic tofu, fragrant black truffle mushroom broth, baby bok choy & toasted sesame.",
    price: 289,
    discountPrice: 249,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80",
    stock: 14,
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useCart();
  const { calculateDistanceAndEta, currentPlace } = useLocation();

  const [categories, setCategories] = useState(defaultCategories);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [addingId, setAddingId] = useState("");
  const [addedId, setAddedId] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Riverside Cart (2.4 mi)");
  const [selectedTime, setSelectedTime] = useState("Today · 8:30 PM");
  const [featuredView, setFeaturedView] = useState("map");
  const [selectedCart, setSelectedCart] = useState({
    id: "riverside",
    name: "Riverside Cart",
    distance: "2.4 mi",
    status: "Open",
    eta: "8-10 mins",
  });

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get("/categories"),
          api.get("/products"),
        ]);

        const apiCats = catRes.data.categories || [];
        if (apiCats.length > 0) {
          setCategories(
            apiCats.slice(0, 8).map((cat) => ({
              _id: cat._id,
              name: cat.name,
              emoji:
                categoryEmojiMap[cat.name.toLowerCase()] || "🛒",
            })),
          );
        }

        const apiProducts = prodRes.data.products || [];
        setFeaturedProducts(apiProducts.slice(0, 6));
      } catch {
        // Fallback gracefully
      }
    };

    loadHomeData();
  }, []);

  const handleStartOrder = (e) => {
    e.preventDefault();
    navigate("/products");
  };

  const handleQuickAdd = async (product) => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setAddingId(product._id);
      await api.post("/cart/add", { productId: product._id, quantity: 1 });
      await refreshCart();
      setAddedId(product._id);
      setTimeout(() => setAddedId(""), 1600);
    } catch {
      navigate(`/products/${product._id}`);
    } finally {
      setAddingId("");
    }
  };

  const getProductTag = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes("tonkotsu") || lower.includes("ramen")) return "// SIGNATURE";
    if (lower.includes("spicy") || lower.includes("chili")) return "🌶️ SPICY";
    if (lower.includes("tofu") || lower.includes("avocado") || lower.includes("vegetable")) return "🌱 VEGAN";
    if (lower.includes("chicken") || lower.includes("prawn") || lower.includes("mutton")) return "🍗 NON-VEG";
    return "// FRESH";
  };

  return (
    <>
      <Navbar />

      <main className="cyber-main-wrapper">
        {/* HERO SECTION WITH MULTICOLOURED SHINING LIGHTS VIDEO BACKGROUND */}
        <section className="neon-hero">
          <div className="hero-video-bg-container">
            <video
              className="hero-video-element"
              autoPlay
              loop
              muted
              playsInline
            >
              <source src="/videos/lights-shine-13306.mp4" type="video/mp4" />
              <source src="/videos/lights-shine-13306.webm" type="video/webm" />
              <source src="https://cdn.pixabay.com/video/2017/12/05/13306-245842847_large.mp4" type="video/mp4" />
            </video>
            <div className="multicolour-lights-overlay" />
            <div className="hero-dark-vignette" />
          </div>

          <div className="hero-grid-lines" aria-hidden="true" />

          <div className="hero-content-container">
            {/* LEFT HERO COLUMN */}
            <div className="neon-hero-left animate-fade-up">
              <div className="hud-tag">
                <span className="slash">//</span> HOT RAMEN <span className="slash">/</span> RECIPE CART <span className="slash">/</span> PICKUP
              </div>

              <h1 className="neon-hero-title">
                RAMEN,
                <br />
                <span className="text-neon-pink">ROUTED HOT</span>
              </h1>

              <p className="neon-hero-sub">
                Fresh, authentic ramen bowls and farm-grade ingredients from our smart food cart.
                Order ahead, skip the line, grab and cook like a pro chef.
              </p>

              {/* CYBERPUNK HUD SELECTOR BOX */}
              <form className="hud-selector-bar" onSubmit={handleStartOrder}>
                {/* Location Select */}
                <div className="hud-select-item">
                  <MapPin size={18} className="hud-icon-cyan" />
                  <div className="hud-select-texts">
                    <span className="hud-label">Pickup location</span>
                    <div className="hud-select-val">
                      <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                      >
                        <option value="Riverside Cart (2.4 mi)">Riverside Cart (2.4 mi)</option>
                        <option value="Central Metro Hub (1.1 mi)">Central Metro Hub (1.1 mi)</option>
                        <option value="Tech Park Cart (0.5 mi)">Tech Park Cart (0.5 mi)</option>
                      </select>
                      <ChevronDown size={14} className="hud-chevron" />
                    </div>
                  </div>
                </div>

                {/* Time Select */}
                <div className="hud-select-item">
                  <Clock size={18} className="hud-icon-cyan" />
                  <div className="hud-select-texts">
                    <span className="hud-label">Pickup time</span>
                    <div className="hud-select-val">
                      <select
                        value={selectedTime}
                        onChange={(e) => setSelectedTime(e.target.value)}
                      >
                        <option value="Today · 8:30 PM">Today · 8:30 PM</option>
                        <option value="Express · 15 Mins">Express · 15 Mins</option>
                        <option value="Today · 9:15 PM">Today · 9:15 PM</option>
                      </select>
                      <ChevronDown size={14} className="hud-chevron" />
                    </div>
                  </div>
                </div>

                {/* Start Order Button */}
                <button type="submit" className="btn-neon-pink hud-action-btn">
                  Start order <ArrowRight size={17} />
                </button>
              </form>
            </div>

            {/* RIGHT HERO COLUMN: CIRCULAR FOOD WITH CYBER HUD */}
            <div className="neon-hero-right animate-fade-up" style={{ animationDelay: "120ms" }}>
              <div className="cyber-dish-frame">
                {/* Sci-Fi Accent Markers */}
                <div className="hud-markers">
                  <span>▲ HOT</span>
                  <span>▲ FRESH</span>
                  <span>▲ BOLD</span>
                </div>

                {/* Japanese Sci-Fi Vertical Text */}
                <div className="hud-vertical-text">
                  ラーメン
                </div>

                {/* Glowing Plate */}
                <div className="circular-plate-glow">
                  <img
                    src="https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=900&auto=format&fit=crop&q=80"
                    alt="Authentic Tonkotsu Ramen with ajitsuke egg and chashu"
                    className="circular-ramen-img"
                  />
                </div>

                {/* Geometric Cyber Lines */}
                <div className="cyber-corner-bracket corner-top-left" />
                <div className="cyber-corner-bracket corner-bottom-right" />
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED MENU & REAL-TIME CART RADAR SECTION */}
        <section className="neon-featured-section">
          <div className="hud-section-header">
            <div className="hud-header-left">
              <div className="hud-tag">
                <span className="slash">//</span> LIVE CART RADAR & FEATURED MENU <span className="slash">//</span>
              </div>
              <div className="hud-tabs-switcher">
                <button
                  type="button"
                  className={`hud-tab-toggle ${featuredView === "map" ? "active" : ""}`}
                  onClick={() => setFeaturedView("map")}
                >
                  <Radio size={14} className="tab-radar-icon" /> Real-Time Cart Map
                </button>
                <button
                  type="button"
                  className={`hud-tab-toggle ${featuredView === "menu" ? "active" : ""}`}
                  onClick={() => setFeaturedView("menu")}
                >
                  🍜 Featured Menu Bowls
                </button>
              </div>
            </div>

            <Link to="/products" className="hud-view-all">
              View all items <ArrowRight size={15} />
            </Link>
          </div>

          <div className="featured-menu-layout">
            {/* LEFT AREA: REAL-TIME MAP (DEFAULT) OR MENU CARDS */}
            {featuredView === "map" ? (
              <RealTimeCartMap
                selectedCartId={selectedCart.id}
                onSelectCart={(cart) => {
                  setSelectedLocation(`${cart.name} (${cart.distance})`);
                  setSelectedCart(cart);
                }}
              />
            ) : (
              <div className="featured-cards-grid">
                {(featuredProducts.length > 0 ? featuredProducts : defaultFallbackDishes)
                  .slice(0, 3)
                  .map((product, index) => {
                    const price = product.discountPrice ?? product.price;
                    const isAdded = addedId === product._id;
                    const tag = getProductTag(product.name);

                    return (
                      <article
                        className="cyber-menu-card animate-fade-up"
                        style={{ animationDelay: `${index * 80}ms` }}
                        key={product._id}
                      >
                        <div className="card-top-row">
                          {/* Circular Food Thumbnail */}
                          <Link to={`/products/${product._id}`} className="card-dish-thumb">
                            <img
                              src={product.image || "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600"}
                              alt={product.name}
                            />
                          </Link>

                          {/* Info & Price */}
                          <div className="card-info-col">
                            <Link to={`/products/${product._id}`}>
                              <h3 className="card-dish-title">{product.name}</h3>
                            </Link>
                            <p className="card-dish-desc">
                              {product.description
                                ? product.description.slice(0, 65) + "..."
                                : "Fresh ingredients, savory broth and seasoned toppings."}
                            </p>
                            <div className="card-price-tag">
                              ₹{price}
                            </div>

                            {/* Outlet Address, Distance & ETA Chip */}
                            {(() => {
                              const locInfo = calculateDistanceAndEta(product.owner, product.preparationTime);
                              const isShop = product.owner?.role === "shop" || Boolean(product.owner?.shopName);
                              const storeName = isShop
                                ? product.owner?.shopName || "Grocery Mart"
                                : product.owner?.restaurantName || "Restaurant Partner";
                              const storeAddress = isShop
                                ? product.owner?.shopAddress || locInfo.storeAddress
                                : product.owner?.restaurantAddress || locInfo.storeAddress;

                              return (
                                <div style={{ marginTop: "8px", fontSize: "11px", color: "#94a3b8" }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: "4px", color: isShop ? "#00f0ff" : "#ff7a00", fontWeight: "700", marginBottom: "3px" }}>
                                    <Store size={11} />
                                    <span>{storeName}</span>
                                    <span style={{ color: "#64748b" }}>•</span>
                                    <span style={{ color: "#cbd5e1", fontWeight: "500" }}>{storeAddress}</span>
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <span style={{ display: "flex", alignItems: "center", gap: "3px", color: "#00f0ff", fontWeight: "600" }}>
                                      <Navigation size={11} /> {locInfo.distanceKm.toFixed(1)} km from {currentPlace.label}
                                    </span>
                                    <span>•</span>
                                    <span style={{ display: "flex", alignItems: "center", gap: "3px", color: "#ff7a00", fontWeight: "700" }}>
                                      <Clock size={11} /> {locInfo.etaShort} ETA
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        {/* Card Footer: Tag + Add Button */}
                        <div className="card-bottom-row">
                          <span className="card-type-chip">{tag}</span>

                          <button
                            type="button"
                            className={`btn-add-cyber ${isAdded ? "btn-added" : ""}`}
                            onClick={() => handleQuickAdd(product)}
                            disabled={product.stock <= 0 || addingId === product._id}
                          >
                            {isAdded ? (
                              <>
                                <Check size={14} /> Added
                              </>
                            ) : (
                              <>
                                <Plus size={14} /> {addingId === product._id ? "..." : "Add"}
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
              </div>
            )}

            {/* NEAREST CART HUD WIDGET */}
            <div className="nearest-cart-widget">
              <div className="cart-widget-icon">
                <MapPin size={28} className="map-pin-pulse" />
              </div>
              <h4 className="cart-widget-title">Nearest Cart</h4>
              <p className="cart-widget-name">{selectedCart.name}</p>
              <div className="cart-widget-status">
                <span>{selectedCart.distance}</span>
                <span className="status-dot-open" />
                <span>{selectedCart.status.split("·")[0].trim()}</span>
              </div>

              <div className="cart-widget-eta-badge">
                <Clock size={13} /> {selectedCart.eta} pickup
              </div>

              <button
                type="button"
                className="cart-widget-switch-view-btn"
                onClick={() => setFeaturedView(featuredView === "map" ? "menu" : "map")}
              >
                {featuredView === "map" ? "🍜 Browse Dishes" : "🛰️ View Real-Time Map"}
              </button>

              <Link to="/products" className="cart-widget-link">
                Order from this cart <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* SHOP BY CATEGORY SECTION (CONTINUOUS RIGHT-TO-LEFT MARQUEE) */}
        <section className="neon-categories-section">
          <div className="hud-section-header">
            <div className="hud-header-left">
              <div className="hud-tag">
                <span className="slash">//</span> EXPLORE CATEGORIES <span className="slash">//</span>
              </div>
              <div className="ticker-live-status-chip">
                <span className="ticker-pulse-beacon" />
                <span>LIVE CONTINUOUS SCROLL · HOVER TO PAUSE</span>
              </div>
            </div>

            <Link to="/products" className="hud-view-all">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {/* INFINITE MOVING MARQUEE (Right to Left) */}
          <div className="categories-marquee-container">
            <div className="marquee-fade-left" aria-hidden="true" />
            <div className="marquee-fade-right" aria-hidden="true" />

            <div className="categories-marquee-track">
              {[...categories, ...categories, ...categories].map((category, index) => (
                <Link
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                  className="cyber-marquee-card"
                  key={`${category._id || category.name}-${index}`}
                >
                  <div className="marquee-card-glow-bg" />
                  <div className="marquee-card-badge">HOT</div>
                  <span className="cyber-marquee-emoji">{category.emoji}</span>
                  <span className="cyber-marquee-name">{category.name}</span>
                  <span className="cyber-marquee-action">
                    Explore <ArrowRight size={12} />
                  </span>
                  <div className="marquee-card-border-beam" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* AI RECIPE SMART GENERATOR HUD */}
        <section className="neon-ai-showcase-section animate-fade-up">
          {/* Floating Ingredients Ambient Effects */}
          <div className="floating-ingredient fl-avocado" aria-hidden="true">🥑</div>
          <div className="floating-ingredient fl-tomato" aria-hidden="true">🍅</div>
          <div className="floating-ingredient fl-chili" aria-hidden="true">🌶️</div>
          <div className="floating-ingredient fl-sparkle" aria-hidden="true">✨</div>

          {/* Top Glowing Chef Badge */}
          <div className="ai-showcase-badge">
            <span className="badge-sparkle-star">✨</span>
            <div className="badge-chef-box">
              <ChefHat size={26} className="badge-chef-icon" />
            </div>
            <span className="badge-sparkle-dot">✦</span>
          </div>

          {/* Headings */}
          <h1 className="ai-showcase-grad-title">AI Recipe Generator</h1>
          <h2 className="ai-showcase-sub-title">Cooking AI for Personalized Meals</h2>

          <p className="ai-showcase-desc">
            Transform any ingredients into delicious recipes with AI. Perfect for
            meal planning, dietary restrictions, and cooking with what you have.
            From <span className="highlight-orange">ingredients to recipe</span> in seconds.
          </p>

          {/* Interactive "Try this" Prompt Pill */}
          <div className="ai-try-pill">
            <span className="ai-try-prefix">Try this:</span>
            <div className="ai-try-card">
              <div className="ai-try-icon">
                <ChefHat size={17} />
              </div>
              <div className="ai-try-text">
                <span className="ai-try-title">Garlic Crusted Top Sirloin with Tortellini and Creamy Mushroom Sauce</span>
                <span className="ai-try-meta">⏱️ 40 min • American Gourmet</span>
              </div>
            </div>
            <Link to="/recipes/generate" className="ai-try-cta-btn">
              Generate <Sparkles size={14} />
            </Link>
          </div>

          {/* Dual Action Buttons */}
          <div className="ai-cta-row">
            <Link to="/recipes/generate" className="btn-neon-pink ai-main-btn">
              <Sparkles size={18} /> Start Generating Recipes
            </Link>
            <Link to="/ingredient-matching" className="btn-neon-outline ai-sub-btn">
              <ChefHat size={18} /> Match Ingredients from Cart
            </Link>
          </div>

          {/* Real Showcase Dish Image with Neon Border Frame */}
          <div className="ai-showcase-dish-display">
            <div className="ai-dish-glow-frame">
              <img
                src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80"
                alt="Garlic Crusted Top Sirloin with Creamy Sauce"
                className="ai-dish-img"
              />
              <div className="ai-dish-tag-badge">
                <Sparkles size={14} />
                <span>AI Masterpiece • 100% Match</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default Home;
