import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChefHat, Sparkles, Plus } from "lucide-react";
import api from "../../services/api";
import Navbar from "./Navbar";

const QUICK_INGREDIENTS = [
  "Tomato",
  "Onion",
  "Paneer",
  "Garlic",
  "Spinach",
  "Potato",
  "Rice",
  "Butter",
];

const GenerateRecipe = () => {
  const navigate = useNavigate();
  const [ingredients, setIngredients] = useState("");
  const [dietaryType, setDietaryType] = useState("Vegetarian");
  const [cookingTime, setCookingTime] = useState(30);
  const [servings, setServings] = useState(2);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  const addQuickIngredient = (item) => {
    const current = ingredients
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (current.some((c) => c.toLowerCase() === item.toLowerCase())) {
      return;
    }

    setIngredients(current.length > 0 ? `${current.join(", ")}, ${item}` : item);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const ingredientList = ingredients
      .split(/[\n,]/)
      .map((ingredient) => ingredient.trim())
      .filter(Boolean);

    if (ingredientList.length === 0) {
      setError("Add at least one ingredient to generate a recipe.");
      return;
    }

    try {
      setGenerating(true);
      setError("");

      const response = await api.post("/recipes/generate", {
        ingredients: ingredientList,
        dietaryType,
        cookingTime: Number(cookingTime),
        servings: Number(servings),
      });

      navigate(`/recipes/${response.data.recipe._id}`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to generate a recipe. Please try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="recipes-page">
        <Link to="/recipes" className="recipe-back-link">
          <ArrowLeft size={17} />
          Back to Recipes
        </Link>

        <section className="recipes-header animate-fade-up">
          <div>
            <span className="recipes-eyebrow">
              <Sparkles size={16} /> AI RECIPE CREATOR
            </span>
            <h1>Generate a Recipe</h1>
            <p>Tell us what you have, and we’ll create a recipe for you.</p>
          </div>
        </section>

        <form
          className="ingredient-search-form generate-recipe-form animate-fade-up"
          onSubmit={handleSubmit}
        >
          <label htmlFor="ingredients">Available ingredients</label>
          <textarea
            id="ingredients"
            className="generate-textarea"
            value={ingredients}
            onChange={(event) => setIngredients(event.target.value)}
            placeholder="Tomatoes, rice, onions, paneer..."
            rows="4"
            required
          />
          <small className="generate-hint">
            Separate ingredients with commas or new lines, or tap quick-add chips
            below:
          </small>

          <div className="quick-ingredients-chips">
            {QUICK_INGREDIENTS.map((item) => (
              <button
                type="button"
                key={item}
                className="quick-chip"
                onClick={() => addQuickIngredient(item)}
              >
                <Plus size={13} /> {item}
              </button>
            ))}
          </div>

          <div className="generate-options-grid">
            <div className="generate-option-field">
              <label htmlFor="dietaryType">Dietary Preference</label>
              <select
                id="dietaryType"
                value={dietaryType}
                onChange={(event) => setDietaryType(event.target.value)}
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Eggetarian">Eggetarian</option>
              </select>
            </div>

            <div className="generate-option-field">
              <label htmlFor="cookingTime">Max Time (mins)</label>
              <input
                id="cookingTime"
                type="number"
                min="1"
                max="300"
                value={cookingTime}
                onChange={(event) => setCookingTime(event.target.value)}
              />
            </div>

            <div className="generate-option-field">
              <label htmlFor="servings">Servings</label>
              <input
                id="servings"
                type="number"
                min="1"
                max="20"
                value={servings}
                onChange={(event) => setServings(event.target.value)}
              />
            </div>
          </div>

          {error && <p className="recipes-message recipes-error">{error}</p>}

          <button
            type="submit"
            className="recipes-generate-btn btn-glow"
            disabled={generating}
          >
            <ChefHat size={18} />
            {generating ? "Cooking up your recipe..." : "Generate Recipe"}
          </button>
        </form>
      </main>
    </>
  );
};

export default GenerateRecipe;
