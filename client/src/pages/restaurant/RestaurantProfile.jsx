import { useEffect, useState } from "react";
import { User, Store, MapPin, Phone, Mail, Save, CheckCircle } from "lucide-react";
import api from "../../services/api";

const RestaurantProfile = () => {
  const [form, setForm] = useState({ name: "", phone: "", restaurantName: "", restaurantAddress: "" });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/restaurant/profile");
        const u = res.data.user;
        setEmail(u.email || "");
        setForm({
          name: u.name || "",
          phone: u.phone || "",
          restaurantName: u.restaurantName || "",
          restaurantAddress: u.restaurantAddress || "",
        });
      } catch {
        setMessage({ text: "Failed to load profile", type: "error" });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/restaurant/profile", form);
      setMessage({ text: "Profile updated successfully!", type: "success" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Update failed", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="rest-loading"><div className="rest-spinner" /><p>Loading profile...</p></div>;

  return (
    <div className="rest-profile-page">
      <div className="rest-page-header">
        <div>
          <h1><User size={26} /> Restaurant Profile</h1>
          <p>Manage your account and restaurant details</p>
        </div>
      </div>

      {message.text && (
        <div className={`rest-alert ${message.type === "error" ? "rest-alert-error" : "rest-alert-success"}`}>
          {message.type !== "error" && <CheckCircle size={16} />}
          {message.text}
        </div>
      )}

      <div className="rest-profile-card">
        <div className="rest-profile-avatar">
          <Store size={48} />
          <div>
            <h2>{form.restaurantName || form.name}</h2>
            <span>{email}</span>
          </div>
        </div>

        <form onSubmit={handleSave} className="rest-form rest-profile-form">
          <div className="rest-form-row">
            <div className="rest-field">
              <label><User size={14} /> Your Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" />
            </div>
            <div className="rest-field">
              <label><Phone size={14} /> Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9999999999" />
            </div>
          </div>
          <div className="rest-field">
            <label><Mail size={14} /> Email (read-only)</label>
            <input value={email} readOnly className="rest-readonly" />
          </div>
          <div className="rest-field">
            <label><Store size={14} /> Restaurant Name</label>
            <input name="restaurantName" value={form.restaurantName} onChange={handleChange} placeholder="Your restaurant name" />
          </div>
          <div className="rest-field">
            <label><MapPin size={14} /> Restaurant Address</label>
            <textarea name="restaurantAddress" value={form.restaurantAddress} onChange={handleChange} rows={2} placeholder="Street, City, State" />
          </div>
          <button type="submit" className="rest-btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RestaurantProfile;
