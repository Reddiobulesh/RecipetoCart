import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ChefHat,
  User,
  ShieldCheck,
  UtensilsCrossed,
  ShoppingBasket,
  ArrowRight,
  KeyRound,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const ROLES = [
  {
    id: "customer",
    label: "Customer",
    icon: User,
    accent: "#00f0ff",
    dashboard: "/",
    desc: "Order hot ramen bowls & ingredients",
    registerLink: "/register",
  },
  {
    id: "admin",
    label: "Admin",
    icon: ShieldCheck,
    accent: "#a855f7",
    dashboard: "/admin/dashboard",
    desc: "Platform administration & system HUD",
    registerLink: null,
  },
  {
    id: "restaurant",
    label: "Restaurant",
    icon: UtensilsCrossed,
    accent: "#ff7a00",
    dashboard: "/restaurant/dashboard",
    desc: "Manage menus, accept orders & cook dishes",
    registerLink: "/restaurant/register",
  },
  {
    id: "shop",
    label: "Shop",
    icon: ShoppingBasket,
    accent: "#4ade80",
    dashboard: "/shop/dashboard",
    desc: "Grocery products, inventory & fulfillment",
    registerLink: "/shop/register",
  },
];

const Login = () => {
  const navigate = useNavigate();
  const { login, setAuthSession } = useAuth();

  const [selectedRole, setSelectedRole] = useState("customer");
  const [loginMethod, setLoginMethod] = useState("otp"); // "otp" or "password"
  const [otpStep, setOtpStep] = useState(1); // 1 = enter email to receive OTP, 2 = enter OTP

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentRoleObj = ROLES.find((r) => r.id === selectedRole) || ROLES[0];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleRedirect = (user) => {
    if (user.role === "admin") {
      navigate(
        selectedRole === "restaurant"
          ? "/restaurant/dashboard"
          : selectedRole === "shop"
          ? "/shop/dashboard"
          : "/admin/dashboard"
      );
    } else if (user.role === "restaurant") {
      navigate("/restaurant/dashboard");
    } else if (user.role === "shop") {
      navigate("/shop/dashboard");
    } else {
      navigate("/");
    }
  };

  // 1. Password-based login
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const user = await login(formData.email.trim(), formData.password);
      localStorage.setItem("user", JSON.stringify(user));

      // Role authorization
      if (selectedRole === "admin" && user.role !== "admin") {
        setError("This account does not have Admin access privileges.");
        setLoading(false);
        return;
      }
      if (selectedRole === "restaurant" && user.role !== "restaurant" && user.role !== "admin") {
        setError("This account is not registered as a Restaurant Owner.");
        setLoading(false);
        return;
      }
      if (selectedRole === "shop" && user.role !== "shop" && user.role !== "admin") {
        setError("This account is not registered as a Grocery Shop Owner.");
        setLoading(false);
        return;
      }

      handleRedirect(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password.",
      );
    } finally {
      setLoading(false);
    }
  };

  // 2. OTP-based login: Step 1 (Send OTP to real email)
  const handleSendLoginOtp = async (e) => {
    e.preventDefault();
    if (!formData.email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login-send-otp", {
        email: formData.email.trim(),
        role: selectedRole,
      });

      setSuccess(res.data.message);
      setOtpStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to dispatch login OTP to your email.");
    } finally {
      setLoading(false);
    }
  };

  // 2. OTP-based login: Step 2 (Verify OTP & Login)
  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim() || otp.trim().length !== 6) {
      setError("Please enter the complete 6-digit verification code from your email.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login-verify-otp", {
        email: formData.email.trim(),
        otp: otp.trim(),
        role: selectedRole,
      });

      const { token, user } = res.data;
      if (setAuthSession) {
        setAuthSession(token, user);
      } else {
        localStorage.setItem("token", token);
      }
      localStorage.setItem("user", JSON.stringify(user));

      handleRedirect(user);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card" style={{ maxWidth: "520px" }}>
        <Link to="/" className="auth-logo">
          <ChefHat size={34} />
          <span>
            Recipe<span>-to-Cart</span>
          </span>
        </Link>

        <div className="auth-heading">
          <h1>Portal Login</h1>
          <p>Select your account type and sign in to continue</p>
        </div>

        {/* ROLE SELECTION BAR */}
        <div
          className="role-selection-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "8px",
            marginBottom: "20px",
            background: "rgba(7, 9, 14, 0.6)",
            padding: "6px",
            borderRadius: "14px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          {ROLES.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  setSelectedRole(role.id);
                  setError("");
                  setSuccess("");
                  setOtpStep(1);
                  setOtp("");
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "10px 4px",
                  borderRadius: "10px",
                  border: isSelected
                    ? `1px solid ${role.accent}`
                    : "1px solid transparent",
                  background: isSelected
                    ? `rgba(255, 255, 255, 0.06)`
                    : "transparent",
                  color: isSelected ? role.accent : "#94a3b8",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: isSelected
                    ? `0 0 14px ${role.accent}33`
                    : "none",
                }}
              >
                <Icon size={18} />
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: isSelected ? "700" : "500",
                    fontFamily: "Outfit, sans-serif",
                  }}
                >
                  {role.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* ROLE CONTEXT BADGE */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: `${currentRoleObj.accent}15`,
            border: `1px solid ${currentRoleObj.accent}40`,
            borderRadius: "10px",
            padding: "10px 14px",
            marginBottom: "18px",
            fontSize: "13px",
            color: "#f1f5f9",
          }}
        >
          <span
            style={{
              display: "inline-block",
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: currentRoleObj.accent,
              boxShadow: `0 0 8px ${currentRoleObj.accent}`,
            }}
          />
          <span>
            Signing in as <strong>{currentRoleObj.label}</strong> —{" "}
            {currentRoleObj.desc}
          </span>
        </div>

        {/* AUTH METHOD SELECTOR TABS (OTP vs Password) */}
        <div
          style={{
            display: "flex",
            background: "rgba(14, 21, 38, 0.8)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "10px",
            padding: "4px",
            marginBottom: "20px",
            gap: "6px",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setLoginMethod("otp");
              setError("");
              setSuccess("");
            }}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "8px 12px",
              borderRadius: "8px",
              border: "none",
              background:
                loginMethod === "otp"
                  ? `linear-gradient(90deg, ${currentRoleObj.accent}33, transparent)`
                  : "transparent",
              color: loginMethod === "otp" ? "#ffffff" : "#94a3b8",
              fontWeight: loginMethod === "otp" ? "700" : "500",
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <Sparkles size={14} color={loginMethod === "otp" ? currentRoleObj.accent : "#94a3b8"} />
            Login with Email OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginMethod("password");
              setError("");
              setSuccess("");
            }}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "8px 12px",
              borderRadius: "8px",
              border: "none",
              background:
                loginMethod === "password"
                  ? `linear-gradient(90deg, ${currentRoleObj.accent}33, transparent)`
                  : "transparent",
              color: loginMethod === "password" ? "#ffffff" : "#94a3b8",
              fontWeight: loginMethod === "password" ? "700" : "500",
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <KeyRound size={14} color={loginMethod === "password" ? currentRoleObj.accent : "#94a3b8"} />
            Login with Password
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="rest-alert rest-alert-success">{success}</div>}

        {/* 1. LOGIN WITH OTP FORM */}
        {loginMethod === "otp" && (
          otpStep === 1 ? (
            <form onSubmit={handleSendLoginOtp}>
              <div className="auth-input-group">
                <label htmlFor="email">Email Address</label>
                <div className="auth-input">
                  <Mail size={19} />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder={
                      selectedRole === "admin"
                        ? "admin@recipetocart.com"
                        : selectedRole === "restaurant"
                        ? "restaurant@neonramen.com"
                        : selectedRole === "shop"
                        ? "shop@neonmart.com"
                        : "user@example.com"
                    }
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
                style={{
                  background: `linear-gradient(135deg, ${currentRoleObj.accent}, #ff007f)`,
                  boxShadow: `0 0 20px ${currentRoleObj.accent}55`,
                  marginTop: "16px",
                }}
              >
                {loading ? "Dispatching OTP..." : <>Send 6-Digit Login Code <ArrowRight size={16} /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyLoginOtp}>
              <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13px", marginBottom: "16px" }}>
                A 6-digit login verification code was sent to <strong style={{ color: currentRoleObj.accent }}>{formData.email}</strong>
              </p>

              <div className="auth-input-group">
                <label htmlFor="otp">Enter 6-Digit OTP</label>
                <div className="auth-input">
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ""));
                      setError("");
                    }}
                    style={{
                      textAlign: "center",
                      letterSpacing: "6px",
                      fontSize: "22px",
                      fontWeight: "800",
                      color: currentRoleObj.accent,
                    }}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
                style={{
                  background: `linear-gradient(135deg, ${currentRoleObj.accent}, #ff007f)`,
                  boxShadow: `0 0 20px ${currentRoleObj.accent}55`,
                  marginTop: "16px",
                }}
              >
                {loading ? "Verifying OTP..." : `Verify & Access ${currentRoleObj.label} Portal`}
              </button>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "14px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(1);
                    setOtp("");
                    setError("");
                  }}
                  className="rest-btn-ghost"
                  style={{ fontSize: "12px", padding: "6px 12px" }}
                >
                  ← Change Email
                </button>
                <button
                  type="button"
                  onClick={handleSendLoginOtp}
                  className="rest-btn-ghost"
                  disabled={loading}
                  style={{ fontSize: "12px", padding: "6px 12px" }}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )
        )}

        {/* 2. LOGIN WITH PASSWORD FORM */}
        {loginMethod === "password" && (
          <form onSubmit={handlePasswordSubmit}>
            <div className="auth-input-group">
              <label htmlFor="email">Email Address</label>
              <div className="auth-input">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder={
                    selectedRole === "admin"
                      ? "admin@recipetocart.com"
                      : selectedRole === "restaurant"
                      ? "restaurant@neonramen.com"
                      : selectedRole === "shop"
                      ? "shop@neonmart.com"
                      : "user@example.com"
                  }
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="password">Password</label>
              <div className="auth-input">
                <Lock size={19} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="auth-forgot">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
              style={{
                background: `linear-gradient(135deg, ${currentRoleObj.accent}, #ff007f)`,
                boxShadow: `0 0 20px ${currentRoleObj.accent}55`,
              }}
            >
              {loading ? "Authenticating..." : `Login as ${currentRoleObj.label}`}
            </button>
          </form>
        )}

        {currentRoleObj.registerLink && (
          <p className="auth-switch">
            Don't have a {currentRoleObj.label.toLowerCase()} account?{" "}
            <Link to={currentRoleObj.registerLink}>
              Create {currentRoleObj.label} Account <ArrowRight size={13} style={{ verticalAlign: "middle" }} />
            </Link>
          </p>
        )}

        <Link to="/" className="auth-back-home">
          ← Back to Home
        </Link>
      </div>
    </main>
  );
};

export default Login;
