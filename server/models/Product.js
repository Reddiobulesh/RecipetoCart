const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: 0,
    },

    discountPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    unit: {
      type: String,
      enum: ["kg", "gram", "litre", "ml", "piece", "pack"],
      default: "piece",
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    preparationTime: {
      type: Number, // in minutes (e.g. 15, 20, 25 mins)
      default: 20,
    },

    distanceKm: {
      type: Number, // distance in km from delivery hubs / customer (e.g. 1.8, 2.5)
      default: 2.4,
    },

    rating: {
      type: Number,
      default: 4.8,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
