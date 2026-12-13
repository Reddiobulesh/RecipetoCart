const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOtpEmail } = require("../services/emailService");

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Generate 6-digit cryptographic random OTP
const generateRandomOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ==========================================
// 1. REGISTRATION WITH EMAIL OTP
// ==========================================

// Step 1: Send OTP to email for account creation
const sendRegisterOtp = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if email already registered
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered. Please log in instead.",
      });
    }

    // Hash the password for temporary staging
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate 6-digit OTP
    const otp = generateRandomOtp();

    // Remove any previous pending registration OTP for this email
    await Otp.deleteMany({ email: normalizedEmail, purpose: "register" });

    // Store in Otp collection (auto-expires in 10 minutes)
    await Otp.create({
      email: normalizedEmail,
      otp,
      purpose: "register",
      tempData: {
        name: name.trim(),
        password: hashedPassword,
        phone: (phone || "").trim(),
      },
    });

    // Send OTP via email
    const emailResult = await sendOtpEmail({
      toEmail: normalizedEmail,
      otp,
      purpose: "register",
      userName: name.trim(),
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to dispatch verification email to ${normalizedEmail}. ${emailResult.warning || "Please check your email address and try again."}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}. Please check your inbox and spam folder.`,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("sendRegisterOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send verification OTP",
      error: error.message,
    });
  }
};

// Step 2: Verify OTP and create the user account
const verifyRegisterOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and verification OTP are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = otp.toString().trim();

    // Find the latest active OTP for this email
    const record = await Otp.findOne({
      email: normalizedEmail,
      purpose: "register",
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Verification code has expired or is invalid. Please request a new code.",
      });
    }

    if (record.otp !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: "Incorrect 6-digit OTP code. Please check your email and try again.",
      });
    }

    // OTP matches! Create the user account from tempData
    const { name, password, phone } = record.tempData;

    // Double check email uniqueness
    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      user = await User.create({
        name,
        email: normalizedEmail,
        password,
        phone: phone || "",
        role: "customer",
      });
    }

    // Clean up OTP record
    await Otp.deleteMany({ email: normalizedEmail, purpose: "register" });

    // Generate login token
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Email verified and account created successfully! Welcome to Neon Ramen Cart.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("verifyRegisterOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Account verification failed",
      error: error.message,
    });
  }
};

// Legacy direct registration (backward compatibility)
const registerUser = async (req, res) => {
  // Redirect to sendRegisterOtp
  return sendRegisterOtp(req, res);
};

// ==========================================
// 2. FORGOT PASSWORD WITH EMAIL OTP
// ==========================================

// Step 1: Send OTP to email for password reset
const sendForgotPasswordOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user exists
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found registered with this email address.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin password cannot be reset from this screen.",
      });
    }

    // Generate 6-digit OTP
    const otp = generateRandomOtp();

    // Delete any existing forgot_password OTP for this email
    await Otp.deleteMany({ email: normalizedEmail, purpose: "forgot_password" });

    // Save in Otp collection
    await Otp.create({
      email: normalizedEmail,
      otp,
      purpose: "forgot_password",
    });

    // Send email
    const emailResult = await sendOtpEmail({
      toEmail: normalizedEmail,
      otp,
      purpose: "forgot_password",
      userName: user.name,
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to dispatch reset code email to ${normalizedEmail}. ${emailResult.warning || "Please try again."}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `A 6-digit password reset code has been sent to ${normalizedEmail}. Please check your inbox and spam folder.`,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("sendForgotPasswordOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send reset code",
      error: error.message,
    });
  }
};

// Step 2: Verify OTP and update password
const verifyForgotPasswordOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, 6-digit OTP, and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = otp.toString().trim();

    // Look up OTP
    const record = await Otp.findOne({
      email: normalizedEmail,
      purpose: "forgot_password",
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Reset code has expired or is invalid. Please request a new code.",
      });
    }

    if (record.otp !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: "Incorrect 6-digit reset code. Please check your email and try again.",
      });
    }

    // Find user
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Hash and save new password
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    // Delete OTP records
    await Otp.deleteMany({ email: normalizedEmail, purpose: "forgot_password" });

    return res.status(200).json({
      success: true,
      message: "Password successfully updated! You can now log in with your new password.",
    });
  } catch (error) {
    console.error("verifyForgotPasswordOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reset password",
      error: error.message,
    });
  }
};

// Legacy reset password handler
const resetPassword = async (req, res) => {
  return verifyForgotPasswordOtp(req, res);
};

// ==========================================
// 4. RESTAURANT OWNER REGISTRATION WITH OTP
// ==========================================

const sendRestaurantRegisterOtp = async (req, res) => {
  try {
    const { name, email, password, phone, restaurantName, restaurantAddress } = req.body;

    if (!name || !email || !password || !restaurantName) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and restaurant name are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered. Please log in.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const otp = generateRandomOtp();

    await Otp.deleteMany({ email: normalizedEmail, purpose: "restaurant_register" });
    await Otp.create({
      email: normalizedEmail,
      otp,
      purpose: "restaurant_register",
      tempData: {
        name: name.trim(),
        password: hashedPassword,
        phone: (phone || "").trim(),
        restaurantName: restaurantName.trim(),
        restaurantAddress: (restaurantAddress || "").trim(),
      },
    });

    const emailResult = await sendOtpEmail({
      toEmail: normalizedEmail,
      otp,
      purpose: "register",
      userName: name.trim(),
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to send OTP to ${normalizedEmail}. ${emailResult.warning || ""}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}. Check your inbox.`,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("sendRestaurantRegisterOtp error:", error);
    return res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
};

const verifyRestaurantRegisterOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = otp.toString().trim();

    const record = await Otp.findOne({ email: normalizedEmail, purpose: "restaurant_register" }).sort({ createdAt: -1 });
    if (!record) {
      return res.status(400).json({ success: false, message: "OTP expired or invalid. Request a new one." });
    }
    if (record.otp !== cleanOtp) {
      return res.status(400).json({ success: false, message: "Incorrect OTP. Check your email and try again." });
    }

    const { name, password, phone, restaurantName, restaurantAddress } = record.tempData;

    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      user = await User.create({
        name,
        email: normalizedEmail,
        password,
        phone: phone || "",
        role: "restaurant",
        restaurantName: restaurantName || "",
        restaurantAddress: restaurantAddress || "",
      });
    }

    await Otp.deleteMany({ email: normalizedEmail, purpose: "restaurant_register" });
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Restaurant account created! Welcome to your dashboard.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        restaurantName: user.restaurantName,
      },
    });
  } catch (error) {
    console.error("verifyRestaurantRegisterOtp error:", error);
    return res.status(500).json({ success: false, message: "Account creation failed" });
  }
};

// ==========================================
// 3. LOGIN CUSTOMER
// ==========================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

// ==========================================
// 5. SHOP OWNER REGISTRATION WITH OTP
// ==========================================

const sendShopRegisterOtp = async (req, res) => {
  try {
    const { name, email, password, phone, shopName, shopAddress } = req.body;

    if (!name || !email || !password || !shopName) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and shop name are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered. Please log in.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const otp = generateRandomOtp();

    await Otp.deleteMany({ email: normalizedEmail, purpose: "shop_register" });
    await Otp.create({
      email: normalizedEmail,
      otp,
      purpose: "shop_register",
      tempData: {
        name: name.trim(),
        password: hashedPassword,
        phone: (phone || "").trim(),
        shopName: shopName.trim(),
        shopAddress: (shopAddress || "").trim(),
      },
    });

    const emailResult = await sendOtpEmail({
      toEmail: normalizedEmail,
      otp,
      purpose: "register",
      userName: name.trim(),
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to send OTP to ${normalizedEmail}. ${emailResult.warning || ""}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}. Check your inbox.`,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("sendShopRegisterOtp error:", error);
    return res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
};

const verifyShopRegisterOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = otp.toString().trim();

    const record = await Otp.findOne({ email: normalizedEmail, purpose: "shop_register" }).sort({ createdAt: -1 });
    if (!record) {
      return res.status(400).json({ success: false, message: "OTP expired or invalid. Request a new one." });
    }
    if (record.otp !== cleanOtp) {
      return res.status(400).json({ success: false, message: "Incorrect OTP. Check your email and try again." });
    }

    const { name, password, phone, shopName, shopAddress } = record.tempData;

    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      user = await User.create({
        name,
        email: normalizedEmail,
        password,
        phone: phone || "",
        role: "shop",
        shopName: shopName || "",
        shopAddress: shopAddress || "",
      });
    }

    await Otp.deleteMany({ email: normalizedEmail, purpose: "shop_register" });
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Shop account created! Welcome to your dashboard.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        shopName: user.shopName,
      },
    });
  } catch (error) {
    console.error("verifyShopRegisterOtp error:", error);
    return res.status(500).json({ success: false, message: "Account creation failed" });
  }
};

// ==========================================
// 6. LOGIN WITH REAL-TIME EMAIL OTP (ALL ROLES)
// ==========================================

const sendLoginOtp = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "No active account found with this email. Please check your email or register.",
      });
    }

    // Role check if specified
    if (role && role !== "all") {
      if (role === "admin" && user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Account does not have Admin access privileges." });
      }
      if (role === "restaurant" && user.role !== "restaurant" && user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Account is not registered as a Restaurant Owner." });
      }
      if (role === "shop" && user.role !== "shop" && user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Account is not registered as a Grocery Shop Owner." });
      }
    }

    const otp = generateRandomOtp();

    await Otp.deleteMany({ email: normalizedEmail, purpose: "login_otp" });
    await Otp.create({
      email: normalizedEmail,
      otp,
      purpose: "login_otp",
    });

    const emailResult = await sendOtpEmail({
      toEmail: normalizedEmail,
      otp,
      purpose: "login",
      userName: user.name,
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to dispatch login OTP to ${normalizedEmail}. ${emailResult.warning || ""}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `A 6-digit login OTP code has been dispatched to ${normalizedEmail}.`,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("sendLoginOtp error:", error);
    return res.status(500).json({ success: false, message: "Failed to send login OTP" });
  }
};

const verifyLoginOtp = async (req, res) => {
  try {
    const { email, otp, role } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and 6-digit OTP code are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = otp.toString().trim();

    const record = await Otp.findOne({ email: normalizedEmail, purpose: "login_otp" }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Login code expired or invalid. Please request a new code.",
      });
    }

    if (record.otp !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: "Incorrect 6-digit login code. Please check your email and try again.",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account not found or deactivated.",
      });
    }

    if (role && role !== "all") {
      if (role === "admin" && user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Account does not have Admin access privileges." });
      }
      if (role === "restaurant" && user.role !== "restaurant" && user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Account is not registered as a Restaurant Owner." });
      }
      if (role === "shop" && user.role !== "shop" && user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Account is not registered as a Grocery Shop Owner." });
      }
    }

    await Otp.deleteMany({ email: normalizedEmail, purpose: "login_otp" });
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful with email OTP!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        restaurantName: user.restaurantName,
        shopName: user.shopName,
      },
    });
  } catch (error) {
    console.error("verifyLoginOtp error:", error);
    return res.status(500).json({ success: false, message: "Login verification failed" });
  }
};

module.exports = {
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
};
