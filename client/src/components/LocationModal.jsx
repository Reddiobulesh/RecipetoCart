import { useState } from "react";
import {
  MapPin,
  Navigation,
  X,
  Check,
  Search,
  Sparkles,
  Compass,
  AlertCircle,
  Building,
} from "lucide-react";
import { useLocation } from "../context/useLocation";

const LocationModal = () => {
  const {
    currentPlace,
    isModalOpen,
    closeLocationModal,
    selectLocation,
    setCustomAddress,
    detectGps,
    detectingGps,
    gpsError,
    availableHubs,
  } = useLocation();

  const [inputVal, setInputVal] = useState("");

  if (!isModalOpen) return null;

  const handleSubmitCustom = (e) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setCustomAddress(inputVal.trim());
      setInputVal("");
    }
  };

  return (
    <div
      className="location-modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(3, 7, 18, 0.75)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={closeLocationModal}
    >
      <div
        className="location-modal-card animate-fade-up"
        style={{
          width: "100%",
          maxWidth: "480px",
          background: "#0c1322",
          border: "1px solid rgba(0, 240, 255, 0.3)",
          borderRadius: "18px",
          padding: "24px",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 240, 255, 0.15)",
          color: "#f8fafc",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "18px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#00f0ff", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
              <Compass size={14} /> Set Your Delivery Location
            </div>
            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#fff", marginTop: "4px", margin: 0 }}>
              Where should we deliver?
            </h3>
          </div>
          <button
            type="button"
            onClick={closeLocationModal}
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "none",
              color: "#94a3b8",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Current Active Location Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 14px",
            background: "rgba(0, 240, 255, 0.08)",
            border: "1px solid rgba(0, 240, 255, 0.25)",
            borderRadius: "12px",
            marginBottom: "16px",
          }}
        >
          <MapPin size={18} color="#00f0ff" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: "11px", color: "#94a3b8", display: "block" }}>CURRENT LOCATION</span>
            <strong style={{ fontSize: "13.5px", color: "#00f0ff", display: "block", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
              {currentPlace.address}
            </strong>
          </div>
          <span style={{ fontSize: "10px", padding: "2px 8px", background: "rgba(0, 240, 255, 0.2)", color: "#00f0ff", borderRadius: "20px", fontWeight: "700" }}>
            ACTIVE
          </span>
        </div>

        {/* Detect GPS Button */}
        <button
          type="button"
          onClick={detectGps}
          disabled={detectingGps}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "12px",
            background: "linear-gradient(135deg, rgba(255, 122, 0, 0.15), rgba(255, 0, 127, 0.15))",
            border: "1px solid rgba(255, 122, 0, 0.4)",
            borderRadius: "12px",
            color: "#ffaa40",
            fontWeight: "700",
            fontSize: "13.5px",
            cursor: detectingGps ? "wait" : "pointer",
            marginBottom: "16px",
            transition: "all 0.2s ease",
          }}
        >
          <Navigation size={16} className={detectingGps ? "animate-spin" : ""} />
          {detectingGps ? "Detecting high-precision GPS..." : "Detect My Live GPS Location"}
        </button>

        {gpsError && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#f87171", marginBottom: "12px" }}>
            <AlertCircle size={14} /> {gpsError}
          </div>
        )}

        {/* Custom Address Input */}
        <form onSubmit={handleSubmitCustom} style={{ marginBottom: "18px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#131d33",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              borderRadius: "10px",
              padding: "0 12px",
            }}
          >
            <Search size={16} color="#64748b" />
            <input
              type="text"
              placeholder="Type your area, street, or apartment name..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                padding: "11px 10px",
                color: "#fff",
                fontSize: "13px",
              }}
            />
            {inputVal && (
              <button
                type="submit"
                style={{
                  background: "#00f0ff",
                  border: "none",
                  color: "#030712",
                  fontWeight: "700",
                  fontSize: "11px",
                  borderRadius: "6px",
                  padding: "5px 10px",
                  cursor: "pointer",
                }}
              >
                Set
              </button>
            )}
          </div>
        </form>

        {/* Popular Delivery Hubs */}
        <div>
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "10px" }}>
            Popular Delivery Hubs
          </span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 160px), 1fr))", gap: "8px", maxHeight: "180px", overflowY: "auto" }}>
            {availableHubs.map((hub) => {
              const isSelected = currentPlace.label.toLowerCase() === hub.label.split(",")[0].toLowerCase();
              return (
                <button
                  key={hub.label}
                  type="button"
                  onClick={() => selectLocation(hub.label.split(",")[0])}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    background: isSelected ? "rgba(0, 240, 255, 0.15)" : "#131d33",
                    border: isSelected ? "1px solid #00f0ff" : "1px solid rgba(255, 255, 255, 0.08)",
                    color: isSelected ? "#00f0ff" : "#cbd5e1",
                    fontSize: "12px",
                    fontWeight: isSelected ? "700" : "500",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", overflow: "hidden" }}>
                    <Building size={13} style={{ flexShrink: 0 }} />
                    <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                      {hub.label.split(",")[0]}
                    </span>
                  </div>
                  {isSelected && <Check size={14} color="#00f0ff" style={{ flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Helpful Info footer */}
        <div style={{ marginTop: "18px", paddingTop: "12px", borderTop: "1px solid rgba(255, 255, 255, 0.08)", fontSize: "11px", color: "#64748b", textAlign: "center" }}>
          Distances & delivery estimates across all dishes are live calculated from this spot.
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
