const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    unit: {
      type: String,
      default: "piece",
    },
  },
  { _id: false },
);

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Recipe title is required"],
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    ingredients: {
      type: [ingredientSchema],
      required: true,
    },

    instructions: {
      type: [String],
      required: true,
    },

    cookingTime: {
      type: Number,
      default: 30,
    },

    servings: {
      type: Number,
      default: 2,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },

    cuisine: {
      type: String,
      default: "Indian",
    },

    dietaryType: {
      type: String,
      enum: ["Vegetarian", "Non-Vegetarian", "Vegan", "Eggetarian"],
      default: "Vegetarian",
    },

    generatedByAI: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Recipe = mongoose.model("Recipe", recipeSchema);

module.exports = Recipe;
