import { createContext, useContext, useState, useEffect, useCallback } from "react";

const LocationContext = createContext(null);

// Known geographic coordinate hubs for precise Haversine distance
const PRESET_HUBS = {
  "silk board": { lat: 12.9176, lon: 77.6238, label: "Silk Board, Bangalore" },
  "btm layout": { lat: 12.9165, lon: 77.6101, label: "BTM Layout, Bangalore" },
  "hsr layout": { lat: 12.9121, lon: 77.6446, label: "HSR Layout, Bangalore" },
  "koramangala": { lat: 12.9352, lon: 77.6245, label: "Koramangala, Bangalore" },
  "indiranagar": { lat: 12.9719, lon: 77.6412, label: "Indiranagar, Bangalore" },
  "electronic city": { lat: 12.8452, lon: 77.6602, label: "Electronic City, Bangalore" },
  "whitefield": { lat: 12.9698, lon: 77.7499, label: "Whitefield, Bangalore" },
  "neon city": { lat: 12.9750, lon: 77.6000, label: "Neon City Center, Food District" },
};

// Calculate distance in km between two lat/lon points using Haversine formula
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

// Resolve coordinates or approximate location from an address string
const findCoordinates = (addressText) => {
  if (!addressText) return PRESET_HUBS["silk board"];
  const lower = addressText.toLowerCase();
  for (const [key, hub] of Object.entries(PRESET_HUBS)) {
    if (lower.includes(key)) return hub;
  }
  // Default to Silk Board if not matched
  return PRESET_HUBS["silk board"];
};

export const LocationProvider = ({ children }) => {
  // Current customer location (persisted in localStorage)
  const [currentPlace, setCurrentPlace] = useState(() => {
    try {
      const saved = localStorage.getItem("recipe_cart_current_location");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      label: "Silk Board",
      address: "Silk Board, Bangalore",
      lat: 12.9176,
      lon: 77.6238,
      isGps: false,
    };
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");

  // Persist current place
  useEffect(() => {
    try {
      localStorage.setItem("recipe_cart_current_location", JSON.stringify(currentPlace));
    } catch {}
  }, [currentPlace]);

  // Set predefined or custom location
  const selectLocation = (hubKey) => {
    const hub = PRESET_HUBS[hubKey.toLowerCase()] || {
      label: hubKey,
      address: `${hubKey}, Bangalore`,
      lat: 12.9176,
      lon: 77.6238,
      isGps: false,
    };
    setCurrentPlace({
      label: hub.label.split(",")[0],
      address: hub.address || hub.label,
      lat: hub.lat,
      lon: hub.lon,
      isGps: false,
    });
    setIsModalOpen(false);
  };

  // Set direct custom address typed by user
  const setCustomAddress = (fullAddress) => {
    if (!fullAddress.trim()) return;
    const coords = findCoordinates(fullAddress);
    const shortLabel = fullAddress.split(",")[0].trim();
    setCurrentPlace({
      label: shortLabel,
      address: fullAddress.trim(),
      lat: coords.lat,
      lon: coords.lon,
      isGps: false,
    });
    setIsModalOpen(false);
  };

  // Auto-detect browser GPS location
  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingGps(true);
    setGpsError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Determine closest known landmark or default
        let closestLabel = "Current GPS Location";
        let minD = Infinity;
        for (const [key, hub] of Object.entries(PRESET_HUBS)) {
          const d = haversineKm(latitude, longitude, hub.lat, hub.lon);
          if (d < minD) {
            minD = d;
            closestLabel = `${hub.label.split(",")[0]} (GPS)`;
          }
        }

        setCurrentPlace({
          label: closestLabel,
          address: `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)} (~${closestLabel})`,
          lat: latitude,
          lon: longitude,
          isGps: true,
        });
        setDetectingGps(false);
        setIsModalOpen(false);
      },
      (error) => {
        setDetectingGps(false);
        setGpsError(
          error.code === 1
            ? "Location permission denied. Please pick your area below."
            : "Could not retrieve GPS coordinates. Please pick your area."
        );
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }, []);

  /**
   * Calculate distance, delivery time, and location breakdown from current customer place
   * @param {Object|string} storeOrAddress - owner object with restaurantAddress/shopAddress, or string address
   * @param {number} prepTimeMinutes - estimated preparation time (default 15)
   */
  const calculateDistanceAndEta = useCallback(
    (storeOrAddress, prepTimeMinutes = 15) => {
      let storeAddress = "";
      let storeName = "";
      let storeRole = "store";

      if (typeof storeOrAddress === "string") {
        storeAddress = storeOrAddress;
      } else if (storeOrAddress && typeof storeOrAddress === "object") {
        storeRole = storeOrAddress.role || (storeOrAddress.restaurantName ? "restaurant" : "shop");
        storeName =
          storeOrAddress.restaurantName ||
          storeOrAddress.shopName ||
          storeOrAddress.name ||
          "Partner Outlet";
        storeAddress =
          storeOrAddress.restaurantAddress ||
          storeOrAddress.shopAddress ||
          "Silk Board, Bangalore";
      }

      if (!storeAddress) {
        storeAddress = "Silk Board, Bangalore";
      }

      const storeCoords = findCoordinates(storeAddress);
      const userCoords = currentPlace;

      // Distance calculation
      let distanceKm = 0.8;
      const cleanStore = storeAddress.toLowerCase();
      const cleanUser = (currentPlace.address || currentPlace.label || "").toLowerCase();

      // If user & store are in same neighborhood (e.g. both silk board)
      const sameArea =
        (cleanStore.includes("silk board") && cleanUser.includes("silk board")) ||
        (cleanStore.includes("btm") && cleanUser.includes("btm")) ||
        (cleanStore.includes("hsr") && cleanUser.includes("hsr")) ||
        (cleanStore.includes("koramangala") && cleanUser.includes("koramangala")) ||
        (cleanStore.includes("indiranagar") && cleanUser.includes("indiranagar"));

      if (sameArea) {
        distanceKm = 0.8;
      } else {
        const rawKm = haversineKm(userCoords.lat, userCoords.lon, storeCoords.lat, storeCoords.lon);
        distanceKm = Math.max(0.7, rawKm);
      }

      // Delivery time: base 10m + ~2.5m/km + prep time
      const prep = prepTimeMinutes || 15;
      const travelMins = Math.round(distanceKm * 2.8);
      const minEta = Math.max(12, Math.round(prep + travelMins - 3));
      const maxEta = Math.round(minEta + 7);

      const isFast = distanceKm <= 1.5;

      return {
        storeName: storeName || (storeRole === "restaurant" ? "Restaurant Partner" : "Grocery Partner"),
        storeAddress: storeAddress.trim(),
        storeRole,
        distanceKm,
        distanceText: `${distanceKm.toFixed(1)} km`,
        distanceFromPlace: `${distanceKm.toFixed(1)} km from ${currentPlace.label}`,
        etaMinsText: `${minEta}-${maxEta} mins delivery`,
        etaShort: `${minEta}-${maxEta}m`,
        isVeryClose: isFast,
        speedBadge: isFast ? "⚡ FASTEST DELIVERY" : "DELIVERING NOW",
        customerPlaceName: currentPlace.label,
      };
    },
    [currentPlace]
  );

  return (
    <LocationContext.Provider
      value={{
        currentPlace,
        selectLocation,
        setCustomAddress,
        detectGps,
        detectingGps,
        gpsError,
        isModalOpen,
        openLocationModal: () => setIsModalOpen(true),
        closeLocationModal: () => setIsModalOpen(false),
        calculateDistanceAndEta,
        availableHubs: Object.keys(PRESET_HUBS).map((k) => PRESET_HUBS[k]),
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
};
