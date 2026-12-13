import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChefHat,
  Clock,
  Users,
  Search,
  Sparkles,
  ClipboardCheck,
  Plus,
  Trash2,
  Flame,
  ArrowRight,
  Eye,
  Check,
  BookOpen,
  Filter,
  X
} from "lucide-react";
import Navbar from "./Navbar";
import api from "../../services/api";

// High-quality curated showcase recipes so the library is always rich and impressive
const CURATED_RECIPES = [
  {
    _id: "curated-1",
    title: "Tokyo 16-Hour Tonkotsu Ramen",
    description: "Rich, creamy pork bone broth with tender slow-braised chashu pork, seasoned ajitsuke soft-boiled egg, wood ear mushrooms and fresh scallions.",
    cookingTime: 40,
    servings: 2,
    difficulty: "Medium",
    dietaryType: "Non-Vegetarian",
    cuisine: "Japanese",
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
    ingredients: [
      { name: "Fresh Ramen Noodles", quantity: 2, unit: "portions" },
      { name: "Tonkotsu Broth Base", quantity: 4, unit: "cups" },
      { name: "Braised Chashu Pork Slices", quantity: 6, unit: "pieces" },
      { name: "Ajitsuke Soft Egg", quantity: 2, unit: "pieces" },
      { name: "Chopped Scallions & Nori", quantity: 2, unit: "tbsp" },
    ],
    instructions: [
      "Bring the rich tonkotsu broth to a gentle simmer in a deep saucepan.",
      "Boil ramen noodles in salted water for exactly 90 seconds until al dente.",
      "Ladle hot broth into pre-warmed ceramic ramen bowls.",
      "Fold in noodles with chopsticks, topping with chashu, halved soft egg, and scallions.",
    ],
  },
  {
    _id: "curated-2",
    title: "Fire-Roasted Spicy Miso Garlic Ramen",
    description: "Smoky red miso broth infused with charred garlic chili oil, spiced ground meat, tender bamboo shoots, sweet corn and nori seaweed.",
    cookingTime: 25,
    servings: 2,
    difficulty: "Easy",
    dietaryType: "Eggetarian",
    cuisine: "Japanese",
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=800&auto=format&fit=crop&q=80",
    ingredients: [
      { name: "Wavy Ramen Noodles", quantity: 2, unit: "bundles" },
      { name: "Spicy Red Miso Paste", quantity: 3, unit: "tbsp" },
      { name: "Chili Garlic Crunch Oil", quantity: 2, unit: "tbsp" },
      { name: "Sweet Corn & Bamboo Shoots", quantity: 0.5, unit: "cup" },
      { name: "Seasoned Boiled Egg", quantity: 2, unit: "pieces" },
    ],
    instructions: [
      "Sauté garlic and chili paste in sesame oil until fragrant and toasted.",
      "Whisk in miso paste and vegetable broth, simmering for 10 minutes.",
      "Cook noodles, drain well, and place in large serving bowls.",
      "Pour boiling spicy broth over noodles and garnish with corn and chili crisp.",
    ],
  },
  {
    _id: "curated-3",
    title: "Crispy Organic Tofu & Black Truffle Bowl",
    description: "Golden pan-crisped organic tofu cubes immersed in a savory black truffle shiitake broth, baby bok choy and toasted sesame seeds.",
    cookingTime: 20,
    servings: 2,
    difficulty: "Easy",
    dietaryType: "Vegan",
    cuisine: "Asian Fusion",
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80",
    ingredients: [
      { name: "Firm Organic Tofu", quantity: 250, unit: "grams" },
      { name: "Shiitake Mushroom Broth", quantity: 3, unit: "cups" },
      { name: "Baby Bok Choy", quantity: 4, unit: "heads" },
      { name: "Black Truffle Oil", quantity: 1, unit: "tsp" },
      { name: "Soba / Rice Noodles", quantity: 200, unit: "grams" },
    ],
    instructions: [
      "Press and cube tofu, pan-frying in sesame oil until golden and crunchy.",
      "Blanch baby bok choy in simmering shiitake broth for 2 minutes.",
      "Cook soba noodles, transfer to bowls and ladle the fragrant broth.",
      "Top with crispy tofu, sesame seeds and a drizzle of black truffle oil.",
    ],
  },
  {
    _id: "curated-4",
    title: "Smoked Teriyaki Chicken Udon Skillet",
    description: "Thick, chewy udon noodles stir-fried in sweet and savory smoked teriyaki glaze with tender chicken breast, bell peppers, and scallions.",
    cookingTime: 30,
    servings: 3,
    difficulty: "Medium",
    dietaryType: "Non-Vegetarian",
    cuisine: "Japanese",
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=800&auto=format&fit=crop&q=80",
    ingredients: [
      { name: "Fresh Sanuki Udon", quantity: 3, unit: "packs" },
      { name: "Smoked Chicken Breast", quantity: 300, unit: "grams" },
      { name: "Teriyaki Sauce Glaze", quantity: 0.5, unit: "cup" },
      { name: "Sliced Bell Peppers", quantity: 1, unit: "cup" },
      { name: "Toasted White Sesame", quantity: 1, unit: "tbsp" },
    ],
    instructions: [
      "Sear chicken slices in a hot wok until lightly charred on the edges.",
      "Toss in sliced bell peppers and stir-fry for 3 minutes.",
      "Add fresh udon noodles and pour over rich teriyaki glaze.",
      "Toss vigorously until noodles are glossy and caramelized. Serve hot.",
    ],
  },
  {
    _id: "curated-5",
    title: "Creamy Sesame Dandan Noodle Bowl",
    description: "A velvety, nutty Sichuan dandan broth made with roasted sesame paste, chili crunch, crumbled plant protein and fresh baby spinach.",
    cookingTime: 18,
    servings: 2,
    difficulty: "Easy",
    dietaryType: "Vegetarian",
    cuisine: "Sichuan",
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=800&auto=format&fit=crop&q=80",
    ingredients: [
      { name: "Wheat Noodles", quantity: 2, unit: "portions" },
      { name: "Roasted Sesame / Tahini Paste", quantity: 3, unit: "tbsp" },
      { name: "Sichuan Chili Oil", quantity: 1.5, unit: "tbsp" },
      { name: "Fresh Baby Spinach", quantity: 2, unit: "cups" },
      { name: "Crushed Peanuts", quantity: 2, unit: "tbsp" },
    ],
    instructions: [
      "Whisk sesame paste, soy sauce, and chili oil in the bottom of serving bowls.",
      "Add 1 cup of hot vegetable stock and stir into a creamy emulsion.",
      "Cook wheat noodles, dropping spinach in for the final 30 seconds.",
      "Drain and transfer to bowls. Garnish with crushed peanuts and scallions.",
    ],
  },
  {
    _id: "curated-6",
    title: "Garlic Crusted Top Sirloin with Creamy Sauce",
    description: "Reverse-seared prime beef steak crusted in crushed garlic, rosemary, and cracked peppercorn, paired with wild mushroom reduction.",
    cookingTime: 35,
    servings: 2,
    difficulty: "Hard",
    dietaryType: "Non-Vegetarian",
    cuisine: "American Gourmet",
    generatedByAI: true,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80",
    ingredients: [
      { name: "Top Sirloin Cut", quantity: 400, unit: "grams" },
      { name: "Minced Garlic & Rosemary", quantity: 3, unit: "tbsp" },
      { name: "Heavy Cream & Mushrooms", quantity: 1, unit: "cup" },
      { name: "Clarified Butter", quantity: 2, unit: "tbsp" },
    ],
    instructions: [
      "Season sirloin steak with sea salt and coarse cracked black pepper.",
      "Sear in a smoking-hot cast-iron skillet with butter, garlic, and herbs.",
      "Baste continuously for 4-5 minutes per side until medium-rare.",
      "Deglaze pan with cream and sautéed mushrooms to create a rich glaze.",
    ],
  },
];

const Recipes = () => {
  const navigate = useNavigate();
  const [userRecipes, setUserRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // "all" or "my"
  const [search, setSearch] = useState("");
  const [dietFilter, setDietFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Modal State for Quick View
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    const fetchUserRecipes = async () => {
      try {
        setLoading(true);
        const res = await api.get("/recipes/my-recipes");
        setUserRecipes(res.data.recipes || []);
      } catch {
        // Fallback gracefully without throwing
      } finally {
        setLoading(false);
      }
    };

    fetchUserRecipes();
  }, []);

  const handleDeleteRecipe = async (recipeId, title) => {
    const confirmed = window.confirm(`Remove "${title}" from your saved recipes?`);
    if (!confirmed) return;

    try {
      await api.delete(`/recipes/${recipeId}`);
      setUserRecipes((prev) => prev.filter((item) => item._id !== recipeId));
      setMessage(`"${title}" was removed from your recipes.`);
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete recipe.");
    }
  };

  // Combine curated and user recipes
  const displayList = activeTab === "my" ? userRecipes : [...CURATED_RECIPES, ...userRecipes];

  const filteredRecipes = displayList.filter((recipe) => {
    const matchesSearch =
      recipe.title?.toLowerCase().includes(search.toLowerCase()) ||
      recipe.description?.toLowerCase().includes(search.toLowerCase());
    const matchesDiet = dietFilter === "All" || recipe.dietaryType === dietFilter;
    const matchesDiff = difficultyFilter === "All" || recipe.difficulty === difficultyFilter;
    return matchesSearch && matchesDiet && matchesDiff;
  });

  return (
    <>
      <Navbar />

      <main className="recipes-page">
        {/* HERO BANNER SECTION */}
        <section className="recipes-hero-banner animate-fade-up">
          <div className="recipes-hero-content">
            <div className="hud-tag">
              <span className="slash">//</span> CHEF'S VAULT <span className="slash">/</span> AI RECIPE ENGINE
            </div>

            <h1 className="recipes-hero-title">
              Artisan Ramen & AI Kitchen Recipes
            </h1>

            <p className="recipes-hero-desc">
              Explore curated chef specials, secret food cart recipes, or generate custom personalized meals using{" "}
              <strong className="text-orange">Google Gemini 3.8 AI</strong> with what you have in your cart.
            </p>

            <div className="recipes-cta-row">
              <Link to="/recipes/generate" className="btn-neon-pink">
                <Sparkles size={17} /> Generate AI Recipe
              </Link>
              <Link to="/ingredient-matching" className="btn-neon-outline">
                <ClipboardCheck size={17} /> Match Cart Ingredients
              </Link>
            </div>
          </div>
        </section>

        {/* CONTROLS & SEARCH BAR */}
        <div className="recipes-toolbar-container">
          {/* View Tab Switcher */}
          <div className="recipes-view-tabs">
            <button
              type="button"
              className={`recipe-tab-btn ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              <BookOpen size={15} /> All Chef & AI Recipes ({CURATED_RECIPES.length + userRecipes.length})
            </button>
            <button
              type="button"
              className={`recipe-tab-btn ${activeTab === "my" ? "active" : ""}`}
              onClick={() => setActiveTab("my")}
            >
              <ChefHat size={15} /> My Saved Recipes ({userRecipes.length})
            </button>
          </div>

          {/* Search Input */}
          <div className="recipes-search-wrap">
            <Search size={18} className="recipes-search-icon" />
            <input
              type="text"
              placeholder="Search recipes, broths, ingredients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* FILTER PILLS */}
        <div className="recipes-filter-pills-row">
          <div className="filter-group">
            <span className="filter-label">Dietary:</span>
            {["All", "Vegetarian", "Vegan", "Eggetarian", "Non-Vegetarian"].map((diet) => (
              <button
                type="button"
                key={diet}
                className={`filter-pill-btn ${dietFilter === diet ? "active" : ""}`}
                onClick={() => setDietFilter(diet)}
              >
                {diet}
              </button>
            ))}
          </div>

          <div className="filter-group">
            <span className="filter-label">Difficulty:</span>
            {["All", "Easy", "Medium", "Hard"].map((diff) => (
              <button
                type="button"
                key={diff}
                className={`filter-pill-btn ${difficultyFilter === diff ? "active" : ""}`}
                onClick={() => setDifficultyFilter(diff)}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="products-message animate-fade-up">
            <span>{message}</span>
            <button type="button" onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        {/* RECIPES GRID */}
        {filteredRecipes.length === 0 ? (
          <div className="recipes-empty-card animate-fade-up">
            <ChefHat size={54} className="text-orange" />
            <h2>No recipes found matching your filter</h2>
            <p>Try clearing your search query or generate a brand new recipe with Gemini AI.</p>
            <Link to="/recipes/generate" className="btn-neon-pink">
              <Sparkles size={16} /> Generate Recipe with AI
            </Link>
          </div>
        ) : (
          <section className="recipes-grid">
            {filteredRecipes.map((recipe, index) => {
              const isCurated = recipe._id.startsWith("curated-");
              return (
                <article
                  className="cyber-recipe-card animate-fade-up"
                  style={{ animationDelay: `${(index % 6) * 60}ms` }}
                  key={recipe._id}
                >
                  {/* Card Thumbnail Frame */}
                  <div className="recipe-card-media">
                    <img
                      src={recipe.image || "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800"}
                      alt={recipe.title}
                      className="recipe-thumb-img"
                    />
                    <div className="recipe-media-overlay" />

                    <div className="recipe-media-badges">
                      <span className="recipe-cuisine-chip">
                        {recipe.cuisine || "Gourmet"}
                      </span>

                      {recipe.generatedByAI && (
                        <span className="recipe-ai-tag">
                          <Sparkles size={12} /> AI Curated
                        </span>
                      )}
                    </div>

                    {!isCurated && (
                      <button
                        type="button"
                        className="recipe-delete-icon-btn"
                        onClick={() => handleDeleteRecipe(recipe._id, recipe.title)}
                        title="Delete from saved"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="recipe-card-body">
                    <h3 className="recipe-card-title">{recipe.title}</h3>
                    <p className="recipe-card-description">
                      {recipe.description?.slice(0, 95)}...
                    </p>

                    {/* Metadata bar */}
                    <div className="recipe-card-meta-bar">
                      <div className="meta-item">
                        <Clock size={14} className="text-orange" />
                        <span>{recipe.cookingTime || 25} min</span>
                      </div>
                      <div className="meta-item">
                        <Users size={14} className="text-neon-cyan" />
                        <span>{recipe.servings || 2} servings</span>
                      </div>
                      <div className="meta-item difficulty-tag">
                        <span className={`diff-dot ${recipe.difficulty?.toLowerCase()}`} />
                        <span>{recipe.difficulty || "Easy"}</span>
                      </div>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="recipe-card-actions">
                      <button
                        type="button"
                        className="btn-recipe-quick-view"
                        onClick={() => setSelectedRecipe(recipe)}
                      >
                        <Eye size={14} /> Quick View
                      </button>

                      <Link
                        to={`/ingredient-matching?recipeId=${recipe._id}`}
                        className="btn-recipe-match"
                      >
                        Match Ingredients <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* MODAL / QUICK VIEW POPUP */}
        {selectedRecipe && (
          <div className="recipe-modal-backdrop" onClick={() => setSelectedRecipe(null)}>
            <div
              className="recipe-modal-card animate-scale-in"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedRecipe(null)}
              >
                <X size={20} />
              </button>

              <div className="modal-recipe-header">
                <img
                  src={selectedRecipe.image}
                  alt={selectedRecipe.title}
                  className="modal-recipe-cover"
                />
                <div className="modal-header-overlay" />
                <div className="modal-header-content">
                  <span className="recipe-ai-tag">
                    <Sparkles size={13} /> {selectedRecipe.cuisine || "Gourmet"} Recipe
                  </span>
                  <h2>{selectedRecipe.title}</h2>
                  <div className="modal-meta-row">
                    <span>⏱️ {selectedRecipe.cookingTime} mins</span>
                    <span>👥 {selectedRecipe.servings} Servings</span>
                    <span>🔥 {selectedRecipe.difficulty} Difficulty</span>
                    <span>🌱 {selectedRecipe.dietaryType}</span>
                  </div>
                </div>
              </div>

              <div className="modal-recipe-body">
                <p className="modal-recipe-summary">{selectedRecipe.description}</p>

                {/* Ingredients Breakdown */}
                <div className="modal-section">
                  <h4>
                    <span className="slash">//</span> REQUIRED INGREDIENTS ({selectedRecipe.ingredients?.length || 0})
                  </h4>
                  <div className="modal-ingredients-grid">
                    {(selectedRecipe.ingredients || []).map((ing, i) => (
                      <div className="modal-ing-pill" key={i}>
                        <span className="ing-check">✓</span>
                        <span className="ing-name">{ing.name}</span>
                        <span className="ing-qty">
                          {ing.quantity} {ing.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preparation Steps */}
                <div className="modal-section">
                  <h4>
                    <span className="slash">//</span> CHEF'S STEP-BY-STEP PREPARATION
                  </h4>
                  <ol className="modal-steps-list">
                    {(selectedRecipe.instructions || []).map((step, i) => (
                      <li key={i}>
                        <span className="step-num">{i + 1}</span>
                        <p>{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Modal Footer CTA */}
                <div className="modal-cta-row">
                  <Link
                    to="/products"
                    className="btn-neon-pink"
                    onClick={() => setSelectedRecipe(null)}
                  >
                    🛒 Order Missing Ingredients for This Recipe
                  </Link>
                  <Link
                    to={`/ingredient-matching?recipeId=${selectedRecipe._id}`}
                    className="btn-neon-outline"
                    onClick={() => setSelectedRecipe(null)}
                  >
                    Match from Pantry
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default Recipes;
