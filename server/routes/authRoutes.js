const express = require("express");

const router = express.Router();

const {
  sendRegisterOtp,
  verifyRegisterOtp,
  registerUser,
  sendForgotPasswordOtp,
  verifyForgotPasswordOtp,
  resetPassword,
  loginUser,
  sendLoginOtp,
  verifyLoginOtp,
  sendRestaurantRegisterOtp,
  verifyRestaurantRegisterOtp,
  sendShopRegisterOtp,
  verifyShopRegisterOtp,
} = require("../controllers/authController");

// Customer registration with OTP flow
router.post("/register-send-otp", sendRegisterOtp);
router.post("/register-verify-otp", verifyRegisterOtp);
router.post("/register", registerUser); // legacy fallback

// Login with Password or OTP
router.post("/login", loginUser);
router.post("/login-send-otp", sendLoginOtp);
router.post("/login-verify-otp", verifyLoginOtp);

// Password reset with OTP flow
router.post("/forgot-password-send-otp", sendForgotPasswordOtp);
router.post("/forgot-password-verify-otp", verifyForgotPasswordOtp);
router.post("/forgot-password", resetPassword); // legacy fallback

// Restaurant owner registration with OTP
router.post("/restaurant-register-send-otp", sendRestaurantRegisterOtp);
router.post("/restaurant-register-verify-otp", verifyRestaurantRegisterOtp);

// Shop owner registration with OTP
router.post("/shop-register-send-otp", sendShopRegisterOtp);
router.post("/shop-register-verify-otp", verifyShopRegisterOtp);

module.exports = router;
