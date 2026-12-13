import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ChefHat,
  CheckCircle2,
  KeyRound,
  ArrowRight,
  RotateCcw,
  AlertCircle
} from "lucide-react";
import api from "../../services/api";

const ForgotPassword = () => {
  const navigate = useNavigate();

  // Step 1: Request OTP via email, Step 2: Enter OTP & New Password
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");


  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Step 1: Dispatch OTP to email
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !email.includes("@")) {
      setError("Please provide a valid registered email address.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/forgot-password-send-otp", {
        email: email.trim(),
      });

      setSuccess(
        res.data.message ||
          `A 6-digit reset code has been sent to ${email.trim()}.`
      );
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not send password reset code. Please check your email."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and save new password
  const handleVerifyAndReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!otp || otp.trim().length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/forgot-password-verify-otp", {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });

      setSuccess(
        res.data.message ||
          "Password successfully reset! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to reset password. Please check your code."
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
      const res = await api.post("/auth/forgot-password-send-otp", {
        email: email.trim(),
      });
      setSuccess("A fresh 6-digit reset code was dispatched to your email!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card animate-scale-in">
        <Link to="/" className="auth-logo">
          <ChefHat size={34} />
          <span>
            NEON<span className="text-orange">RAMEN</span> CART
          </span>
        </Link>

        <div className="auth-heading">
          <h1>{step === 1 ? "Reset Password" : "Enter Security Code"}</h1>
          <p>
            {step === 1
              ? "Enter your registered email and we'll dispatch a 6-digit reset code."
              : `Enter the 6-digit security code sent to ${email}`}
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

        {/* STEP 1: EMAIL INPUT FORM */}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div className="auth-input-group">
              <label htmlFor="reset-email">Registered Email Address</label>
              <div className="auth-input">
                <Mail size={19} />
                <input
                  id="reset-email"
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                "Sending 6-Digit Code..."
              ) : (
                <>
                  Send OTP to Email <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: OTP + NEW PASSWORD FORM */}
        {step === 2 && (
          <form onSubmit={handleVerifyAndReset} className="animate-fade-up">
            <div className="auth-input-group">
              <label htmlFor="reset-otp">Enter 6-Digit Reset Code</label>
              <div className="auth-input otp-highlight-input">
                <KeyRound size={20} className="text-orange" />
                <input
                  id="reset-otp"
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  autoFocus
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="new-password">New Password</label>
              <div className="auth-input">
                <Lock size={19} />
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
              <label htmlFor="confirm-password">Confirm New Password</label>
              <div className="auth-input">
                <Lock size={19} />
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
              disabled={loading || otp.length < 6}
            >
              {loading ? "Verifying & Updating..." : "Verify OTP & Reset Password"}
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
                Change Email
              </button>
            </div>
          </form>
        )}

        <div className="auth-switch">
          Remembered your password? <Link to="/login">Sign In</Link>
        </div>

        <Link to="/" className="auth-back-home">
          ← Back to Food Cart
        </Link>
      </div>
    </main>
  );
};

export default ForgotPassword;
