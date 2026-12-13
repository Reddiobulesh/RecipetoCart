import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  LogOut,
  ShoppingBag,
  ArrowLeft,
  Edit3,
  Save,
  X,
  ChefHat,
} from "lucide-react";

import Navbar from "./Navbar";
import { useAuth } from "../../context/useAuth";

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile, isAdmin } = useAuth();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const startEditing = () => {
    setName(user?.name || "");
    setPhone(user?.phone || "");
    setError("");
    setMessage("");
    setEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setSaving(true);
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="empty-products">
          <h2>Please login to view your profile.</h2>
          <Link to="/login" className="primary-btn">
            Login
          </Link>
        </div>
      </>
    );
  }

  const initial = user.name?.charAt(0).toUpperCase() || "U";

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <section className="profile-container animate-fade-up">
          <div className="profile-header">
            <div className="profile-avatar">{initial}</div>

            <h1>{user.name}</h1>
            <p>Welcome to your Recipe-to-Cart account</p>

            <span className="profile-role">
              <ShieldCheck size={15} />
              {user.role === "admin" ? "Administrator" : "Customer"}
            </span>
          </div>

          {message && (
            <div className="products-message" style={{ marginTop: "20px" }}>
              <span>{message}</span>
              <button type="button" onClick={() => setMessage("")}>
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="auth-error" style={{ marginTop: "20px" }}>
              {error}
            </div>
          )}

          <div className="profile-information">
            <div className="profile-section-header">
              <h2>Personal Information</h2>
              {!editing && (
                <button
                  type="button"
                  className="profile-edit-toggle"
                  onClick={startEditing}
                >
                  <Edit3 size={15} />
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <form className="profile-edit-form" onSubmit={handleSaveProfile}>
                <div className="auth-input-group">
                  <label htmlFor="profile-name">Full Name</label>
                  <div className="auth-input">
                    <User size={18} />
                    <input
                      id="profile-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label htmlFor="profile-phone">Phone Number</label>
                  <div className="auth-input">
                    <Phone size={18} />
                    <input
                      id="profile-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit phone number"
                    />
                  </div>
                </div>

                <div className="profile-edit-actions">
                  <button
                    type="button"
                    className="admin-cancel-btn"
                    onClick={() => setEditing(false)}
                  >
                    <X size={16} /> Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-save-btn"
                    disabled={saving}
                  >
                    <Save size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <User size={20} />
                  </div>
                  <div>
                    <span>Full Name</span>
                    <strong>{user.name}</strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Mail size={20} />
                  </div>
                  <div>
                    <span>Email Address</span>
                    <strong>{user.email}</strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Phone size={20} />
                  </div>
                  <div>
                    <span>Phone Number</span>
                    <strong>{user.phone || "Not provided"}</strong>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="profile-actions">
            <Link to="/orders" className="profile-orders-btn">
              <ShoppingBag size={18} />
              My Orders
            </Link>

            <Link to="/recipes" className="profile-recipes-btn">
              <ChefHat size={18} />
              My Recipes
            </Link>

            {isAdmin && (
              <Link to="/admin/dashboard" className="profile-orders-btn">
                <ShieldCheck size={18} />
                Admin Panel
              </Link>
            )}

            <button
              type="button"
              className="profile-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </section>
      </main>
    </>
  );
};

export default Profile;
