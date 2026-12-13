const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const buildFallbackRecipe = ({
  ingredients,
  dietaryType,
  cookingTime,
  servings,
}) => {
  const cleanIngredients = ingredients.map((item) => item.trim()).filter(Boolean);
  const primary = cleanIngredients[0] || "Vegetables";
  const secondary = cleanIngredients[1] || "Spices";
  const titlePrefix =
    dietaryType === "Vegan"
      ? "Vegan "
      : dietaryType === "Eggetarian"
        ? "Homestyle "
        : "";

  const structuredIngredients = cleanIngredients.map((name) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    quantity: 1,
    unit: /oil|milk|water|cream|sauce/i.test(name) ? "cup" : "piece",
  }));

  if (!cleanIngredients.some((i) => /salt/i.test(i))) {
    structuredIngredients.push({ name: "Salt", quantity: 1, unit: "tsp" });
  }
  if (!cleanIngredients.some((i) => /oil|butter|ghee/i.test(i))) {
    structuredIngredients.push({ name: "Cooking Oil", quantity: 2, unit: "tbsp" });
  }

  return {
    title: `${titlePrefix}Spiced ${primary} & ${secondary} Skillet`,
    description: `A quick, flavorful ${dietaryType.toLowerCase()} dish crafted around ${cleanIngredients.slice(0, 4).join(", ")} ready in ${cookingTime} minutes.`,
    ingredients: structuredIngredients,
    instructions: [
      `Wash, peel, and chop ${cleanIngredients.slice(0, 3).join(", ")} into even bite-sized pieces.`,
      "Heat cooking oil in a heavy-bottomed pan over medium flame for 1 minute.",
      `Add ${primary} and aromatics to the pan and sauté for 4-5 minutes until fragrant and lightly golden.`,
      `Fold in ${cleanIngredients.slice(1).join(", ") || "your remaining ingredients"} along with salt and stir well to combine.`,
      `Cover and simmer on low-medium heat for ${Math.max(5, Math.min(20, Math.floor(Number(cookingTime || 30) * 0.5)))} minutes until tender and cooked through.`,
      `Taste, adjust seasoning, and serve warm for ${servings || 2} servings.`,
    ],
    cookingTime: Number(cookingTime || 30),
    servings: Number(servings || 2),
    difficulty: Number(cookingTime) <= 25 ? "Easy" : "Medium",
    cuisine: "Indian",
    dietaryType: dietaryType || "Vegetarian",
  };
};

const generateRecipe = async ({
  ingredients,
  dietaryType,
  cookingTime,
  servings,
}) => {
  const prompt = `
You are an expert Indian chef and recipe assistant.

Generate one practical recipe using the user's available ingredients.

Available ingredients: ${ingredients.join(", ")}
Dietary preference: ${dietaryType || "Vegetarian"}
Maximum cooking time: ${cookingTime || 30} minutes
Servings: ${servings || 2}

Return ONLY valid JSON in this exact structure:
{
  "title": "Recipe name",
  "description": "Short recipe description",
  "ingredients": [
    {
      "name": "Tomato",
      "quantity": 2,
      "unit": "piece"
    }
  ],
  "instructions": [
    "First preparation step",
    "Second preparation step"
  ],
  "cookingTime": 30,
  "servings": 2,
  "difficulty": "Easy",
  "cuisine": "Indian",
  "dietaryType": "Vegetarian"
}

Rules:
- Use realistic ingredient quantities.
- Use the requested dietary preference.
- Do not include meat in vegetarian or vegan recipes.
- Keep the instructions clear and beginner-friendly.
- Difficulty must be Easy, Medium or Hard.
- Return JSON only, without Markdown.
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = (response.text || "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const recipe = JSON.parse(rawText);
    return recipe;
  } catch (error) {
    console.warn("Gemini AI unavailable, using smart fallback recipe:", error.message);
    return buildFallbackRecipe({
      ingredients,
      dietaryType,
      cookingTime,
      servings,
    });
  }
};

module.exports = { generateRecipe };
