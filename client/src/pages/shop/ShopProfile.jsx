import { useEffect, useState } from "react";
import { User, Store, MapPin, Phone, Mail, Save, CheckCircle } from "lucide-react";
import api from "../../services/api";

const ShopProfile = () => {
  const [form, setForm] = useState({ name: "", phone: "", shopName: "", shopAddress: "" });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/shop/profile");
        const u = res.data.user;
        setEmail(u.email || "");
        setForm({
          name: u.name || "",
          phone: u.phone || "",
          shopName: u.shopName || "",
          shopAddress: u.shopAddress || "",
        });
      } catch {
        setMessage({ text: "Failed to load shop profile", type: "error" });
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
      await api.put("/shop/profile", form);
      setMessage({ text: "Grocery shop profile updated successfully!", type: "success" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update profile", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="rest-loading"><div className="rest-spinner" style={{ borderTopColor: "#00f0ff" }} /><p>Loading profile...</p></div>;

  return (
    <div className="rest-profile-page">
      <div className="rest-page-header">
        <div>
          <h1><User size={26} style={{ color: "#00f0ff" }} /> Grocery Shop Profile</h1>
          <p>Manage your grocery store information and store address</p>
        </div>
      </div>

      {message.text && (
        <div className={`rest-alert ${message.type === "error" ? "rest-alert-error" : "rest-alert-success"}`}>
          {message.type !== "error" && <CheckCircle size={16} />}
          {message.text}
        </div>
      )}

      <div className="rest-profile-card" style={{ borderColor: "rgba(0, 240, 255, 0.25)" }}>
        <div className="rest-profile-avatar" style={{ color: "#00f0ff" }}>
          <Store size={48} />
          <div>
            <h2>{form.shopName || form.name}</h2>
            <span>{email}</span>
          </div>
        </div>

        <form onSubmit={handleSave} className="rest-form rest-profile-form">
          <div className="rest-form-row">
            <div className="rest-field">
              <label><User size={14} /> Owner Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Owner name" />
            </div>
            <div className="rest-field">
              <label><Phone size={14} /> Contact Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9999999999" />
            </div>
          </div>
          <div className="rest-field">
            <label><Mail size={14} /> Email Address (read-only)</label>
            <input value={email} readOnly className="rest-readonly" />
          </div>
          <div className="rest-field">
            <label><Store size={14} /> Grocery Store / Mart Name</label>
            <input name="shopName" value={form.shopName} onChange={handleChange} placeholder="Your store name" />
          </div>
          <div className="rest-field">
            <label><MapPin size={14} /> Store Physical Address</label>
            <textarea name="shopAddress" value={form.shopAddress} onChange={handleChange} rows={2} placeholder="Shop no, street, locality, pincode" />
          </div>
          <button type="submit" className="rest-btn-primary" style={{ background: "linear-gradient(135deg, #00f0ff, #0077ff)" }} disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Profile Details"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ShopProfile;
