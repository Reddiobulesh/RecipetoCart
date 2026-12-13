import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChefHat, Store, Mail, Lock, User, Phone, MapPin, ArrowRight, Eye, EyeOff } from "lucide-react";
import api from "../../services/api";

const RestaurantRegister = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=form, 2=otp
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "",
    restaurantName: "", restaurantAddress: ""
  });
  const [otp, setOtp] = useState("");

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.restaurantName) {
      return setError("Please fill in all required fields.");
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/restaurant-register-send-otp", form);
      setSentEmail(res.data.email);
      setSuccess(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return setError("Enter the 6-digit OTP from your email");
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/restaurant-register-verify-otp", { email: sentEmail, otp });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      navigate("/restaurant/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rest-auth-page">
      <div className="rest-auth-card">
        <div className="rest-auth-header">
          <div className="rest-auth-icon"><ChefHat size={36} /></div>
          <h1>Restaurant Portal</h1>
          <p>Create your restaurant owner account</p>
        </div>

        {error && <div className="rest-alert rest-alert-error">{error}</div>}
        {success && step === 2 && <div className="rest-alert rest-alert-success">{success}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="rest-form">
            <div className="rest-form-row">
              <div className="rest-field">
                <label><User size={14} /> Your Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" required />
              </div>
              <div className="rest-field">
                <label><Phone size={14} /> Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9999999999" />
              </div>
            </div>
            <div className="rest-field">
              <label><Store size={14} /> Restaurant Name *</label>
              <input name="restaurantName" value={form.restaurantName} onChange={handleChange} placeholder="e.g. Spicy Ramen House" required />
            </div>
            <div className="rest-field">
              <label><MapPin size={14} /> Restaurant Address</label>
              <input name="restaurantAddress" value={form.restaurantAddress} onChange={handleChange} placeholder="Street, City, State" />
            </div>
            <div className="rest-field">
              <label><Mail size={14} /> Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="owner@restaurant.com" required />
            </div>
            <div className="rest-field rest-field-pwd">
              <label><Lock size={14} /> Password *</label>
              <div className="rest-pwd-wrap">
                <input name="password" type={showPwd ? "text" : "password"} value={form.password} onChange={handleChange} placeholder="Min 6 characters" required />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="rest-eye-btn">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="rest-btn-primary" disabled={loading}>
              {loading ? "Sending OTP…" : <><ArrowRight size={16} /> Send Verification OTP</>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="rest-form">
            <p className="rest-otp-hint">We sent a 6-digit code to <strong>{sentEmail}</strong>. Enter it below:</p>
            <div className="rest-field">
              <label><Mail size={14} /> 6-Digit OTP</label>
              <input
                type="text" inputMode="numeric" maxLength={6}
                value={otp} onChange={e => { setOtp(e.target.value.replace(/\D/g, "")); setError(""); }}
                placeholder="123456" className="rest-otp-input"
              />
            </div>
            <button type="submit" className="rest-btn-primary" disabled={loading}>
              {loading ? "Verifying…" : <><ChefHat size={16} /> Create Restaurant Account</>}
            </button>
            <button type="button" className="rest-btn-ghost" onClick={() => { setStep(1); setOtp(""); setError(""); }}>
              ← Back
            </button>
          </form>
        )}

        <p className="rest-auth-footer">
          Already have a restaurant account? <Link to="/restaurant/login">Log in here</Link>
        </p>

        <div style={{ textAlign: "center", marginTop: "18px" }}>
          <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "13px", fontWeight: "600", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = "#ff7a00"} onMouseLeave={e => e.target.style.color = "#94a3b8"}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RestaurantRegister;
