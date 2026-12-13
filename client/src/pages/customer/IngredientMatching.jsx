import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  CheckCircle,
  XCircle,
  ShoppingCart,
  ChefHat,
  ArrowLeft,
} from "lucide-react";

import Navbar from "./Navbar";
import api from "../../services/api";
import { useCart } from "../../context/useCart";

const IngredientMatching = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshCart } = useCart();

  const initialRecipeId = searchParams.get("recipeId") || "";

  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(initialRecipeId);
  const [result, setResult] = useState(null);

  const [loadingRecipes, setLoadingRecipes] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const runMatch = useCallback(async (recipeId) => {
    if (!recipeId) return;
    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setResult(null);

      const response = await api.get(`/ingredients/match/${recipeId}`);
      setResult(response.data.result || null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to match ingredients.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const response = await api.get("/recipes/my-recipes");
        const list = response.data.recipes || [];
        setRecipes(list);
        if (initialRecipeId && list.some((r) => r._id === initialRecipeId)) {
          setSelectedRecipe(initialRecipeId);
          runMatch(initialRecipeId);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your recipes.");
      } finally {
        setLoadingRecipes(false);
      }
    };

    fetchRecipes();
  }, [initialRecipeId, runMatch]);

  const checkIngredients = async (e) => {
    e.preventDefault();

    if (!selectedRecipe) {
      setError("Please select a recipe.");
      return;
    }

    await runMatch(selectedRecipe);
  };

  const addMatchedIngredients = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post("/cart/add-recipe", {
        recipeId: selectedRecipe,
      });

      await refreshCart();

      const count = response.data.addedProducts?.length || 0;
      const unavailable = response.data.unavailableProducts?.length || 0;

      setSuccess(
        `${count} product(s) added to cart.${unavailable > 0 ? ` ${unavailable} ingredient(s) unavailable.` : ""}`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add ingredients to cart.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="ingredient-matching-page">
        <button
          type="button"
          className="ingredient-back-btn"
          onClick={() => navigate("/recipes")}
        >
          <ArrowLeft size={17} />
          Back to Recipes
        </button>

        <header className="ingredient-page-heading animate-fade-up">
          <span>
            <ChefHat size={17} />
            SMART INGREDIENT MATCHING
          </span>

          <h1>Check Your Ingredients</h1>

          <p>
            Select one of your saved recipes to check which ingredients are
            available in our store.
          </p>
        </header>

        <form className="ingredient-search-form animate-fade-up" onSubmit={checkIngredients}>
          <label htmlFor="recipeSelect">Select Your Recipe</label>

          {loadingRecipes ? (
            <p>Loading your recipes...</p>
          ) : recipes.length === 0 ? (
            <div>
              <p style={{ marginBottom: "14px", color: "#64748b" }}>
                You haven't generated any recipes yet.
              </p>
              <button
                type="button"
                onClick={() => navigate("/recipes/generate")}
                className="recipes-generate-btn"
              >
                Generate a Recipe
              </button>
            </div>
          ) : (
            <div className="ingredient-search-row">
              <select
                id="recipeSelect"
                value={selectedRecipe}
                onChange={(e) => {
                  setSelectedRecipe(e.target.value);
                  setResult(null);
                  setError("");
                  setSuccess("");
                }}
              >
                <option value="">Choose a recipe</option>

                {recipes.map((recipe) => (
                  <option key={recipe._id} value={recipe._id}>
                    {recipe.title}
                  </option>
                ))}
              </select>

              <button type="submit" disabled={loading}>
                <Search size={18} />
                {loading ? "Checking..." : "Check Ingredients"}
              </button>
            </div>
          )}
        </form>

        {error && (
          <div className="ingredient-result-message ingredient-error">
            {error}
          </div>
        )}

        {success && (
          <div className="ingredient-result-message animate-fade-up">
            <span>{success}</span>{" "}
            <Link to="/cart" className="products-message-link">
              View Cart →
            </Link>
          </div>
        )}

        {result && (
          <section className="ingredient-results animate-fade-up">
            <div className="ingredient-result-summary">
              <h2>Ingredient Matching Results</h2>

              <p>
                Available ingredients:{" "}
                <strong>{result.matchedIngredients?.length || 0}</strong>
              </p>

              <p>
                Missing ingredients:{" "}
                <strong>{result.missingIngredients?.length || 0}</strong>
              </p>
            </div>

            <div className="ingredient-result-columns">
              <div className="ingredient-result-card">
                <h3>
                  <CheckCircle size={20} />
                  Available Ingredients
                </h3>

                {result.matchedIngredients?.length > 0 ? (
                  result.matchedIngredients.map((item, index) => (
                    <div className="ingredient-result-item" key={index}>
                      <div>
                        <strong>{item.ingredientName}</strong>
                        <small>
                          Matched: {item.productName} (₹{item.productPrice}/{item.productUnit})
                        </small>
                      </div>

                      <span>{item.inStock ? "In Stock" : "Out of Stock"}</span>
                    </div>
                  ))
                ) : (
                  <p>No matching products found.</p>
                )}
              </div>

              <div className="ingredient-result-card missing">
                <h3>
                  <XCircle size={20} />
                  Missing Ingredients
                </h3>

                {result.missingIngredients?.length > 0 ? (
                  result.missingIngredients.map((item, index) => (
                    <div className="ingredient-result-item" key={index}>
                      <div>
                        <strong>{item.ingredientName}</strong>
                        <small>
                          Required: {item.requiredQuantity} {item.requiredUnit}
                        </small>
                      </div>

                      <span>Not Found</span>
                    </div>
                  ))
                ) : (
                  <p>All ingredients have matching products!</p>
                )}
              </div>
            </div>

            {(result.matchedIngredients?.length || 0) > 0 && (
              <div className="ingredient-actions-bar">
                <button
                  type="button"
                  className="ingredient-add-cart-btn btn-glow"
                  onClick={addMatchedIngredients}
                  disabled={loading}
                >
                  <ShoppingCart size={19} />
                  {loading ? "Adding..." : "Add Matched Ingredients to Cart"}
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
};

export default IngredientMatching;
