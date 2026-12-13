import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChefHat,
  Clock,
  Users,
  ArrowLeft,
  ShoppingCart,
  ClipboardCheck,
  Sparkles,
} from "lucide-react";
import Navbar from "./Navbar";
import api from "../../services/api";
import { useCart } from "../../context/useCart";

const RecipeDetails = () => {
  const { id } = useParams();
  const { refreshCart } = useCart();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartResult, setCartResult] = useState(null);
  const [cartError, setCartError] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/recipes/${id}`);
        setRecipe(response.data.recipe);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load recipe details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  const handleAddToCart = async () => {
    try {
      setAdding(true);
      setCartError("");
      setCartResult(null);

      const response = await api.post("/cart/add-recipe", {
        recipeId: id,
      });

      await refreshCart();
      setCartResult({
        message:
          response.data.message || "Recipe ingredients processed successfully.",
        addedProducts: response.data.addedProducts || [],
        unavailableProducts: response.data.unavailableProducts || [],
      });
    } catch (err) {
      setCartError(
        err.response?.data?.message ||
          "Unable to add recipe ingredients to cart.",
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="recipe-details-page">
          <p className="loading-text">Loading recipe...</p>
        </main>
      </>
    );
  }

  if (error || !recipe) {
    return (
      <>
        <Navbar />
        <main className="recipe-details-page">
          <div className="recipe-details-message">
            <p className="recipes-error">{error || "Recipe not found."}</p>
            <Link to="/recipes" className="recipe-back-link">
              <ArrowLeft size={16} /> Back to Recipes
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="recipe-details-page">
        <Link to="/recipes" className="recipe-back-link">
          <ArrowLeft size={17} />
          Back to Recipes
        </Link>

        <section className="recipe-details-card animate-fade-up">
          <div className="recipe-details-image">
            {recipe.image ? (
              <img src={recipe.image} alt={recipe.title} />
            ) : (
              <div className="recipe-image-placeholder">
                <ChefHat size={72} />
              </div>
            )}
            {recipe.generatedByAI && (
              <span className="recipe-ai-badge">
                <Sparkles size={12} /> AI Recipe
              </span>
            )}
          </div>

          <div className="recipe-details-summary">
            <span className="recipes-eyebrow">
              <ChefHat size={16} /> {recipe.cuisine || "INDIAN"} CUISINE •{" "}
              {recipe.dietaryType || "VEGETARIAN"}
            </span>

            <h1>{recipe.title}</h1>

            <p className="recipe-summary-desc">
              {recipe.description ||
                "A delicious recipe made for your kitchen."}
            </p>

            <div className="recipe-card-meta">
              <span>
                <Clock size={16} />
                {recipe.cookingTime || 0} min
              </span>

              <span>
                <Users size={16} />
                {recipe.servings || 1} servings
              </span>

              <span className="recipe-difficulty-pill">
                {recipe.difficulty || "Easy"}
              </span>
            </div>

            <div className="recipe-details-actions">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding}
                className="recipes-generate-btn btn-glow"
              >
                <ShoppingCart size={18} />
                {adding ? "Adding..." : "Add Ingredients to Cart"}
              </button>

              <Link
                to={`/ingredient-matching?recipeId=${id}`}
                className="recipes-match-btn"
              >
                <ClipboardCheck size={18} />
                Check Ingredient Availability
              </Link>
            </div>

            {cartError && <p className="recipe-cart-error">{cartError}</p>}

            {cartResult && (
              <div className="recipe-cart-feedback animate-fade-up">
                <strong>{cartResult.message}</strong>
                {cartResult.addedProducts.length > 0 && (
                  <p>Added: {cartResult.addedProducts.join(", ")}</p>
                )}
                {cartResult.unavailableProducts.length > 0 && (
                  <p className="unavailable-note">
                    Unavailable: {cartResult.unavailableProducts.join(", ")}
                  </p>
                )}
                <Link to="/cart" className="products-message-link">
                  Go to Cart →
                </Link>
              </div>
            )}
          </div>
        </section>

        <div className="recipe-details-grid">
          <section className="recipe-details-section animate-fade-up">
            <h2>Ingredients ({recipe.ingredients?.length || 0})</h2>

            <div className="recipe-ingredients-list">
              {(recipe.ingredients || []).map((ingredient, index) => (
                <div key={index} className="recipe-ingredient-item">
                  <span>{ingredient.name}</span>
                  <strong>
                    {ingredient.quantity} {ingredient.unit}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          <section className="recipe-details-section animate-fade-up">
            <h2>Cooking Instructions</h2>

            <div className="recipe-instructions-list">
              {(recipe.instructions || []).map((instruction, index) => (
                <div key={index} className="recipe-instruction-item">
                  <span>{index + 1}</span>
                  <p>{instruction}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
};

export default RecipeDetails;
