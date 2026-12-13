const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    otp: {
      type: String,
      required: true,
    },
    purpose: {
      type: String,
      enum: ["register", "forgot_password", "restaurant_register", "shop_register", "login_otp"],
      required: true,
    },
    // Temporary registration data stored until OTP is verified
    tempData: {
      name: String,
      password: String, // hashed
      phone: String,
      restaurantName: String,
      restaurantAddress: String,
      shopName: String,
      shopAddress: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 600, // Document automatically removed after 10 minutes (600 seconds)
    },
  },
  { timestamps: true }
);

const Otp = mongoose.model("Otp", otpSchema);

module.exports = Otp;
