import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChefHat, Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react";
import api from "../../services/api";

const RestaurantLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setError("Email and password are required");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      const { token, user } = res.data;
      if (user.role !== "restaurant" && user.role !== "admin") {
        setError("This account does not have restaurant owner access.");
        setLoading(false);
        return;
      }
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      navigate("/restaurant/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rest-auth-page">
      <div className="rest-auth-card">
        <div className="rest-auth-header">
          <div className="rest-auth-icon"><ChefHat size={36} /></div>
          <h1>Restaurant Login</h1>
          <p>Sign in to your restaurant dashboard</p>
        </div>

        {error && <div className="rest-alert rest-alert-error">{error}</div>}

        <form onSubmit={handleLogin} className="rest-form">
          <div className="rest-field">
            <label><Mail size={14} /> Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="owner@restaurant.com" required />
          </div>
          <div className="rest-field rest-field-pwd">
            <label><Lock size={14} /> Password</label>
            <div className="rest-pwd-wrap">
              <input name="password" type={showPwd ? "text" : "password"} value={form.password} onChange={handleChange} placeholder="Your password" required />
              <button type="button" onClick={() => setShowPwd(v => !v)} className="rest-eye-btn">
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" className="rest-btn-primary" disabled={loading}>
            {loading ? "Signing in…" : <><LogIn size={16} /> Sign In to Dashboard</>}
          </button>
        </form>

        <p className="rest-auth-footer">
          No restaurant account yet? <Link to="/restaurant/register">Create one here</Link>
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

export default RestaurantLogin;
