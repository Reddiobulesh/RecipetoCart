import { useState, useEffect } from "react";
import {
  MapPin,
  Navigation,
  Compass,
  Radio,
  Clock,
  Flame,
  Maximize2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Store,
} from "lucide-react";
import api from "../services/api";
import { useLocation } from "../context/useLocation";

const DEFAULT_FALLBACK_STORES = [
  {
    id: "meghana-silkboard",
    name: "meghana biryani",
    address: "silk board",
    lat: 12.9176,
    lon: 77.6238,
    status: "Open · Dum Biryani Steaming (Fresh Batch)",
    dishHighlight: "Special Andhra Chicken Biryani & Kebabs",
    accentColor: "#ff7a00",
    role: "restaurant",
  },
  {
    id: "venkateswara-silkboard",
    name: "venkateswara grocerries",
    address: "silk board",
    lat: 12.9185,
    lon: 77.6248,
    status: "Open · Fresh Daily Stock Ready",
    dishHighlight: "Fresh Dairy, Farm Veggies & Grains",
    accentColor: "#00f0ff",
    role: "shop",
  },
  {
    id: "tokyo-cyber",
    name: "Tokyo Cyber Ramen & Bowls",
    address: "Shop 12, Food District, Neon City",
    lat: 12.9750,
    lon: 77.6000,
    status: "Open · Boiling Broth (98°C)",
    dishHighlight: "Tonkotsu & Black Garlic Ramen",
    accentColor: "#ff007f",
    role: "restaurant",
  },
  {
    id: "green-valley",
    name: "Green Valley Organic Grocery Mart",
    address: "Plot 45, Market Square, Central Lane",
    lat: 12.9352,
    lon: 77.6245,
    status: "Open · Express Organic Dispatch",
    dishHighlight: "Aashirvaad Atta, Cold Butter & Apples",
    accentColor: "#10b981",
    role: "shop",
  },
];

const RealTimeCartMap = ({ onSelectCart, selectedCartId }) => {
  const { currentPlace, calculateDistanceAndEta } = useLocation();
  const [stores, setStores] = useState(DEFAULT_FALLBACK_STORES);
  const [activeCart, setActiveCart] = useState(DEFAULT_FALLBACK_STORES[0]);
  const [userLocation, setUserLocation] = useState(null);
  const [gpsStatus, setGpsStatus] = useState("idle"); // idle, locating, active, denied
  const [radarScanning, setRadarScanning] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(14);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  // Fetch registered active stores from backend
  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await api.get("/products/stores");
        if (res.data?.stores?.length) {
          const colors = ["#ff7a00", "#00f0ff", "#ff007f", "#10b981", "#a855f7"];
          const mapped = res.data.stores.map((s, idx) => {
            const isSilk = (s.address || "").toLowerCase().includes("silk board");
            const baseLat = isSilk ? 12.9176 + (idx * 0.001) : 12.9350 + (idx * 0.008);
            const baseLon = isSilk ? 77.6238 + (idx * 0.001) : 77.6100 + (idx * 0.006);

            return {
              id: s.id,
              name: s.name,
              address: s.address,
              lat: baseLat,
              lon: baseLon,
              status: s.role === "restaurant" ? "Open · Fresh Kitchen Cooking" : "Open · Fresh Inventory Packed",
              dishHighlight: s.role === "restaurant" ? `${s.name} Fresh Dishes` : `${s.name} Fresh Stock`,
              accentColor: colors[idx % colors.length],
              role: s.role,
            };
          });
          setStores(mapped);
          setActiveCart(mapped[0]);
        }
      } catch {
        // Fallback to default registered list
      }
    };
    fetchStores();
  }, []);

  // Keep digital clock ticking
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update active cart when prop or store list changes
  useEffect(() => {
    if (selectedCartId) {
      const match = stores.find((c) => c.id === selectedCartId || c.name.toLowerCase().includes(selectedCartId.toLowerCase()));
      if (match) setActiveCart(match);
    }
  }, [selectedCartId, stores]);

  // Request browser live GPS
  const handleLocateMe = () => {
    setGpsStatus("locating");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
          });
          setGpsStatus("active");
        },
        () => {
          setGpsStatus("denied");
          // Fallback user location near carts for demonstration
          setUserLocation({
            lat: activeCart.lat - 0.006,
            lon: activeCart.lon - 0.005,
            accuracy: 15,
          });
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    } else {
      setGpsStatus("denied");
    }
  };

  const handleSelectCart = (cart) => {
    setActiveCart(cart);
    if (onSelectCart) {
      onSelectCart(cart);
    }
  };

  // Compute map bounding box for OpenStreetMap
  const centerLat = userLocation
    ? (activeCart.lat + userLocation.lat) / 2
    : activeCart.lat;
  const centerLon = userLocation
    ? (activeCart.lon + userLocation.lon) / 2
    : activeCart.lon;

  // OpenStreetMap embed URL with coordinates
  const delta = 0.025 / (zoomLevel / 13);
  const bbox = `${centerLon - delta},${centerLat - delta},${centerLon + delta},${centerLat + delta}`;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${activeCart.lat}%2C${activeCart.lon}`;

  return (
    <div className="realtime-map-card">
      {/* HUD HEADER */}
      <div className="map-hud-header">
        <div className="map-hud-title-col">
          <div className="map-live-badge">
            <span className="live-dot-pulse" />
            <span>REAL-TIME CART RADAR</span>
          </div>
          <h3 className="map-hud-heading">
            Live Cart Locator & GPS Route
          </h3>
        </div>

        <div className="map-hud-telemetry">
          <div className="telemetry-pill">
            <Radio size={14} className="radar-pulse-icon" />
            <span>GPS: {gpsStatus === "active" ? "LOCKED (8 SATS)" : "ACTIVE SCAN"}</span>
          </div>
          <div className="telemetry-pill clock-pill">
            <Clock size={14} />
            <span>{currentTime}</span>
          </div>
        </div>
      </div>

      {/* CART LOCATION SELECTOR TABS */}
      <div className="map-cart-tabs">
        {stores.map((cart) => {
          const isSelected = activeCart.id === cart.id;
          const locInfo = calculateDistanceAndEta(cart.address);
          return (
            <button
              key={cart.id}
              type="button"
              className={`map-cart-tab-btn ${isSelected ? "tab-active" : ""}`}
              onClick={() => handleSelectCart(cart)}
              style={{
                borderColor: isSelected ? cart.accentColor : "transparent",
              }}
            >
              <div
                className="tab-pin-indicator"
                style={{ backgroundColor: cart.accentColor }}
              />
              <div className="tab-info" style={{ textAlign: "left" }}>
                <span className="tab-cart-name" style={{ display: "block" }}>{cart.name}</span>
                <span className="tab-cart-meta" style={{ display: "block", fontSize: "11px", color: isSelected ? "#00f0ff" : "#94a3b8" }}>
                  📍 {cart.address} • {locInfo.distanceKm.toFixed(1)} km ({locInfo.etaShort})
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* MAP VIEWER CONTAINER */}
      <div className="map-viewport-wrapper">
        {/* OpenStreetMap Live Iframe Layer with Dark Mode Filter */}
        <iframe
          title="Real-Time Food Cart GPS Map"
          className="osm-map-frame"
          src={osmUrl}
          loading="lazy"
        />

        {/* HUD SCI-FI OVERLAYS */}
        <div className="map-sci-fi-grid" aria-hidden="true" />

        {/* Concentric Radar Rings */}
        {radarScanning && (
          <div className="radar-overlay-container" aria-hidden="true">
            <div className="radar-concentric ring-1" />
            <div className="radar-concentric ring-2" />
            <div className="radar-concentric ring-3" />
            <div className="radar-sweep-beam" />
          </div>
        )}

        {/* REAL-TIME CART PIN OVERLAY (CENTERED HUD PIN) */}
        {(() => {
          const activeLoc = calculateDistanceAndEta(activeCart.address);
          return (
            <div className="cart-hud-center-pin">
              <div
                className="cart-beacon-glow"
                style={{ borderColor: activeCart.accentColor, boxShadow: `0 0 25px ${activeCart.accentColor}` }}
              />
              <div className="cart-pin-bubble" style={{ borderColor: activeCart.accentColor }}>
                <MapPin size={22} color={activeCart.accentColor} />
                <div className="cart-pin-label">
                  <strong>{activeCart.name}</strong>
                  <span>📍 {activeCart.address} • {activeLoc.distanceKm.toFixed(1)} km from {currentPlace.label}</span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* USER LOCATION PIN (WHEN GPS LOCATED) */}
        {userLocation && (
          <div className="user-hud-gps-pin">
            <div className="user-beacon-ping" />
            <div className="user-pin-bubble">
              <Navigation size={16} />
              <span>You in {currentPlace.label} (~{userLocation.accuracy}m GPS)</span>
            </div>
          </div>
        )}

        {/* MAP FLOATING CONTROLS */}
        <div className="map-floating-controls">
          <button
            type="button"
            className="map-control-btn"
            title="Zoom In"
            onClick={() => setZoomLevel((z) => Math.min(18, z + 1))}
          >
            +
          </button>
          <button
            type="button"
            className="map-control-btn"
            title="Zoom Out"
            onClick={() => setZoomLevel((z) => Math.max(11, z - 1))}
          >
            -
          </button>
          <button
            type="button"
            className={`map-control-btn gps-btn ${gpsStatus === "locating" ? "spinning" : ""}`}
            title="Locate My GPS Position"
            onClick={handleLocateMe}
          >
            <Compass size={17} />
          </button>
          <button
            type="button"
            className={`map-control-btn ${radarScanning ? "radar-on" : ""}`}
            title="Toggle Radar Sweep"
            onClick={() => setRadarScanning((r) => !r)}
          >
            <Radio size={16} />
          </button>
        </div>

        {/* BOTTOM TELEMETRY BAR */}
        {(() => {
          const activeLoc = calculateDistanceAndEta(activeCart.address);
          return (
            <div className="map-bottom-telemetry">
              <div className="telemetry-item">
                <span className="telemetry-label">OUTLET & ADDRESS:</span>
                <span className="telemetry-val text-neon-cyan">
                  {activeCart.name} (📍 {activeCart.address})
                </span>
              </div>

              <div className="telemetry-item">
                <span className="telemetry-label">DISTANCE FROM {currentPlace.label.toUpperCase()}:</span>
                <span className="telemetry-val text-orange">
                  {activeLoc.distanceKm.toFixed(1)} km · {activeLoc.etaMinsText}
                </span>
              </div>

              <div className="telemetry-item">
                <span className="telemetry-label">STATUS:</span>
                <span className="telemetry-val text-neon-pink">
                  ⚡ {activeCart.status}
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* QUICK STATUS FOOTER IN CARD */}
      <div className="map-status-footer">
        <div className="map-status-left">
          <Flame size={16} className="text-orange" />
          <span>
            Featured at this cart: <strong>{activeCart.dishHighlight}</strong>
          </span>
        </div>

        <button
          type="button"
          className="map-refresh-route-btn"
          onClick={handleLocateMe}
        >
          <RefreshCw size={14} className={gpsStatus === "locating" ? "animate-spin" : ""} />
          {gpsStatus === "active" ? "GPS Synced" : "Track My Real-Time Distance"}
        </button>
      </div>
    </div>
  );
};

export default RealTimeCartMap;
