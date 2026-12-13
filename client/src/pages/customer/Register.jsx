import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ChefHat,
  KeyRound,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const { setAuthSession } = useAuth();

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // Step state: 1 = Form Details, 2 = Verify Email OTP
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");


  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Step 1: Send verification OTP to user's email
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/register-send-otp", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });

      setSuccess(
        res.data.message ||
          `A 6-digit verification code has been dispatched to ${formData.email}.`
      );
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to dispatch verification code. Please verify your email."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify the 6-digit OTP and complete account registration
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!otp || otp.trim().length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/register-verify-otp", {
        email: formData.email.trim(),
        otp: otp.trim(),
      });

      const { token, user } = res.data;
      if (token && user) {
        setAuthSession(token, user);
      }

      setSuccess("Email verified and account activated successfully!");
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Incorrect or expired verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP handler
  const handleResendOtp = async () => {
    setError("");
    setSuccess("");
    try {
      setResending(true);
      const res = await api.post("/auth/register-send-otp", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });
      setSuccess("New 6-digit code sent to your email!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card register-card animate-scale-in">
        <Link to="/" className="auth-logo">
          <ChefHat size={34} />
          <span>
            NEON<span className="text-orange">RAMEN</span> CART
          </span>
        </Link>

        <div className="auth-heading">
          <h1>{step === 1 ? "Create Account" : "Verify Your Email"}</h1>
          <p>
            {step === 1
              ? "Join us to order hot ramen bowls and get custom AI recipes."
              : `Enter the 6-digit OTP sent to ${formData.email}`}
          </p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="auth-success-badge animate-fade-up">
            <CheckCircle2 size={16} />
            <span>{success}</span>
          </div>
        )}

        {/* STEP 1: REGISTRATION DETAILS FORM */}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div className="auth-input-group">
              <label htmlFor="name">Full Name</label>
              <div className="auth-input">
                <User size={19} />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="e.g. Kenji Tanaka"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="email">Email Address</label>
              <div className="auth-input">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@domain.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="phone">Phone Number (Optional)</label>
              <div className="auth-input">
                <Phone size={19} />
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  placeholder="+1 (555) 019-2834"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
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
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex="-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="auth-input">
                <Lock size={19} />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  tabIndex="-1"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                "Sending Verification Code..."
              ) : (
                <>
                  Send OTP to Email <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: ENTER 6-DIGIT EMAIL OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="animate-fade-up">
            <div className="auth-input-group">
              <label htmlFor="otp">Enter 6-Digit Email OTP</label>
              <div className="auth-input otp-highlight-input">
                <KeyRound size={20} className="text-orange" />
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  autoFocus
                  required
                />
              </div>
              <span className="auth-hint">
                Check your inbox and spam folder. Code is valid for 10 minutes.
              </span>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || otp.length < 6}
            >
              {loading ? "Verifying OTP & Activating..." : "Verify OTP & Create Account"}
            </button>

            <div className="otp-actions-row">
              <button
                type="button"
                className="otp-resend-btn"
                onClick={handleResendOtp}
                disabled={resending}
              >
                <RotateCcw size={14} className={resending ? "animate-spin" : ""} />
                {resending ? "Sending..." : "Resend Code"}
              </button>

              <button
                type="button"
                className="otp-back-btn"
                onClick={() => setStep(1)}
              >
                Change Email / Edit
              </button>
            </div>
          </form>
        )}

        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>

        <Link to="/" className="auth-back-home">
          ← Back to Food Cart
        </Link>
      </div>
    </main>
  );
};

export default Register;
