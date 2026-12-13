import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBasket, Store, Mail, Lock, User, Phone, MapPin, ArrowRight, Eye, EyeOff } from "lucide-react";
import api from "../../services/api";

const ShopRegister = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=form, 2=otp
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "",
    shopName: "", shopAddress: ""
  });
  const [otp, setOtp] = useState("");

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.shopName) {
      return setError("Please fill in all required fields.");
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/shop-register-send-otp", form);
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
      const res = await api.post("/auth/shop-register-verify-otp", { email: sentEmail, otp });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      navigate("/shop/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rest-auth-page">
      <div className="rest-auth-card" style={{ borderColor: "rgba(0, 240, 255, 0.35)", boxShadow: "0 0 35px rgba(0, 0, 0, 0.7), 0 0 20px rgba(0, 240, 255, 0.15)" }}>
        <div className="rest-auth-header">
          <div className="rest-auth-icon" style={{ background: "rgba(0, 240, 255, 0.15)", borderColor: "rgba(0, 240, 255, 0.4)", color: "#00f0ff" }}>
            <ShoppingBasket size={36} />
          </div>
          <h1>Grocery Shop Portal</h1>
          <p>Create your grocery shop owner account</p>
        </div>

        {error && <div className="rest-alert rest-alert-error">{error}</div>}
        {success && step === 2 && <div className="rest-alert rest-alert-success">{success}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="rest-form">
            <div className="rest-form-row">
              <div className="rest-field">
                <label><User size={14} /> Owner Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" required />
              </div>
              <div className="rest-field">
                <label><Phone size={14} /> Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9999999999" />
              </div>
            </div>
            <div className="rest-field">
              <label><Store size={14} /> Grocery Shop Name *</label>
              <input name="shopName" value={form.shopName} onChange={handleChange} placeholder="e.g. Fresh Daily Mart" required />
            </div>
            <div className="rest-field">
              <label><MapPin size={14} /> Grocery Store Address</label>
              <input name="shopAddress" value={form.shopAddress} onChange={handleChange} placeholder="Market St, City, Pincode" />
            </div>
            <div className="rest-field">
              <label><Mail size={14} /> Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="owner@grocerymart.com" required />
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
            <button type="submit" className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)", boxShadow: "0 0 20px rgba(0, 240, 255, 0.4)" }} disabled={loading}>
              {loading ? "Sending OTP…" : <><ArrowRight size={16} /> Send Verification OTP</>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="rest-form">
            <p className="rest-otp-hint">We dispatched a 6-digit OTP code to <strong>{sentEmail}</strong>. Enter it below:</p>
            <div className="rest-field">
              <label><Mail size={14} /> 6-Digit OTP Code</label>
              <input
                type="text" inputMode="numeric" maxLength={6}
                value={otp} onChange={e => { setOtp(e.target.value.replace(/\D/g, "")); setError(""); }}
                placeholder="123456" className="rest-otp-input" style={{ color: "#00f0ff !important" }}
              />
            </div>
            <button type="submit" className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} disabled={loading}>
              {loading ? "Verifying…" : <><ShoppingBasket size={16} /> Create Grocery Shop Account</>}
            </button>
            <button type="button" className="rest-btn-ghost" onClick={() => { setStep(1); setOtp(""); setError(""); }}>
              ← Back
            </button>
          </form>
        )}

        <p className="rest-auth-footer">
          Already registered as grocery shop? <Link to="/shop/login" style={{ color: "#00f0ff" }}>Log in here</Link>
        </p>

        <div style={{ textAlign: "center", marginTop: "18px" }}>
          <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "13px", fontWeight: "600", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = "#00f0ff"} onMouseLeave={e => e.target.style.color = "#94a3b8"}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ShopRegister;
