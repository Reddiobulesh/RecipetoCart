require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Recipe = require("./models/Recipe");

const categoriesData = [
  {
    name: "Ramen & Bowls",
    description: "Authentic broths, noodles, and ready-to-cook bowl kits",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Non-Veg & Meats",
    description: "Fresh chicken, tender cuts, seafood and eggs",
    image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Vegetables",
    description: "Farm-fresh organic greens, crisp scallions and herbs",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Fruits",
    description: "Sun-ripened fresh fruits and berries",
    image: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Dairy & Eggs",
    description: "Farm eggs, rich cream, milk, butter and artisan cheese",
    image: "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Grains & Noodles",
    description: "Authentic ramen noodles, basmati rice, pasta and flour",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Spices & Sauces",
    description: "Chili oils, miso paste, curry spices and soy sauce",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
  {
    name: "Bakery",
    description: "Artisan sourdough, buns, and fresh bake rolls",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80",
    isActive: true,
  },
];

const productsData = [
  // Ramen & Bowls
  {
    name: "Tonkotsu Ramen Kit",
    category: "Ramen & Bowls",
    description: "Rich 12-hour pork broth concentrate, fresh hand-pulled noodles, chashu pork slices, seasoned ajitsuke tamago egg, bamboo shoots, and nori seaweed.",
    price: 349,
    discountPrice: 299,
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 45,
    isAvailable: true,
  },
  {
    name: "Spicy Miso Ramen Bowl",
    category: "Ramen & Bowls",
    description: "Spicy fermented miso broth, wavy ramen noodles, chili rayu oil, sweet corn, minced garlic pork, and fresh scallions.",
    price: 329,
    discountPrice: 289,
    image: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 38,
    isAvailable: true,
  },
  {
    name: "Crispy Tofu Ponzu Bowl",
    category: "Ramen & Bowls",
    description: "Golden pan-crisped organic tofu, scallions, sesame seeds, ginger ponzu reduction with jasmine rice.",
    price: 249,
    discountPrice: 199,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 25,
    isAvailable: true,
  },

  // Non-Veg & Meats
  {
    name: "Fresh Chicken Breast (Tender Cut)",
    category: "Non-Veg & Meats",
    description: "Farm-raised fresh, boneless, skinless tender chicken breast. High protein, perfect for grilling, curries, and ramen toppings.",
    price: 260,
    discountPrice: 220,
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=800&auto=format&fit=crop&q=80",
    unit: "kg",
    stock: 50,
    isAvailable: true,
  },
  {
    name: "Fresh King Prawns (Cleaned & Deveined)",
    category: "Non-Veg & Meats",
    description: "Ocean fresh jumbo tiger prawns, expertly cleaned and deveined. Juicy and succulent for stir-fries, soups, and curries.",
    price: 499,
    discountPrice: 449,
    image: "https://images.unsplash.com/photo-1559742811-822873691df8?w=800&auto=format&fit=crop&q=80",
    unit: "kg",
    stock: 30,
    isAvailable: true,
  },
  {
    name: "Mutton Curry Cut (Prime Cut)",
    category: "Non-Veg & Meats",
    description: "Tender, succulent bone-in lamb/goat pieces cut specifically for rich slow-cooked curries and stews.",
    price: 680,
    discountPrice: 620,
    image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=800&auto=format&fit=crop&q=80",
    unit: "kg",
    stock: 20,
    isAvailable: true,
  },
  {
    name: "Farm Fresh Brown Eggs (Pack of 12)",
    category: "Dairy & Eggs",
    description: "Cage-free omega-3 enriched brown eggs. Rich yellow yolks ideal for soft boiling, ramen eggs, or baking.",
    price: 120,
    discountPrice: 99,
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 100,
    isAvailable: true,
  },

  // Vegetables
  {
    name: "Fresh Hass Avocados",
    category: "Vegetables",
    description: "Creamy, ripe Hass avocados. Rich in heart-healthy fats, loaded with potassium, perfect for salads and toasts.",
    price: 199,
    discountPrice: 159,
    image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800&auto=format&fit=crop&q=80",
    unit: "piece",
    stock: 60,
    isAvailable: true,
  },
  {
    name: "Crisp Spring Onions & Scallions",
    category: "Vegetables",
    description: "Fresh vibrant green scallions with crisp white bulbs. The quintessential garnish for noodles, soups, and Asian dishes.",
    price: 45,
    discountPrice: 35,
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 80,
    isAvailable: true,
  },
  {
    name: "Organic Broccoli Crowns",
    category: "Vegetables",
    description: "Firm, crisp green organic broccoli florets rich in antioxidants, vitamins, and minerals.",
    price: 90,
    discountPrice: 75,
    image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=800&auto=format&fit=crop&q=80",
    unit: "kg",
    stock: 40,
    isAvailable: true,
  },
  {
    name: "Red Cherry Tomatoes",
    category: "Vegetables",
    description: "Sweet, juicy vine-ripened cherry tomatoes. Bursting with natural flavor.",
    price: 80,
    discountPrice: 65,
    image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 70,
    isAvailable: true,
  },

  // Fruits
  {
    name: "Crisp Washington Royal Gala Apples",
    category: "Fruits",
    description: "Sweet, juicy, and crunchy premium red apples sourced directly from organic orchards.",
    price: 180,
    discountPrice: 149,
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&auto=format&fit=crop&q=80",
    unit: "kg",
    stock: 90,
    isAvailable: true,
  },
  {
    name: "Fresh Strawberries Box",
    category: "Fruits",
    description: "Plump, fragrant red strawberries packed with sweet aroma and antioxidants.",
    price: 160,
    discountPrice: 130,
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 35,
    isAvailable: true,
  },

  // Dairy & Eggs
  {
    name: "Pure Farm Fresh Whole Milk",
    category: "Dairy & Eggs",
    description: "Creamy pasteurized whole milk, rich in calcium and natural proteins.",
    price: 70,
    discountPrice: 62,
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&auto=format&fit=crop&q=80",
    unit: "litre",
    stock: 120,
    isAvailable: true,
  },
  {
    name: "Fresh Malai Paneer (Cottage Cheese)",
    category: "Dairy & Eggs",
    description: "Soft, velvety fresh cottage cheese made from 100% pure cow milk. High protein and melt-in-mouth texture.",
    price: 110,
    discountPrice: 95,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 45,
    isAvailable: true,
  },

  // Grains & Noodles
  {
    name: "Japanese Handmade Ramen Noodles",
    category: "Grains & Noodles",
    description: "Springy, alkaline ramen noodles crafted for absorbing rich broths and holding high cooking heat.",
    price: 150,
    discountPrice: 120,
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 80,
    isAvailable: true,
  },
  {
    name: "Royal Aged Basmati Rice",
    category: "Grains & Noodles",
    description: "Extra-long grain fragrant basmati rice aged for 2 years. Fluffy, non-sticky grains perfect for biryani and fried rice.",
    price: 220,
    discountPrice: 185,
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80",
    unit: "kg",
    stock: 110,
    isAvailable: true,
  },

  // Spices & Sauces
  {
    name: "Artisanal Chili Crisp & Rayu Oil",
    category: "Spices & Sauces",
    description: "Infused with crispy fried garlic, shallots, roasted Sichuan peppercorns, and spicy red chilies in toasted sesame oil.",
    price: 199,
    discountPrice: 169,
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80",
    unit: "piece",
    stock: 65,
    isAvailable: true,
  },
  {
    name: "Organic Red Miso Paste",
    category: "Spices & Sauces",
    description: "Slow-fermented traditional red miso paste packed with rich umami flavor for broths, glazes, and marinades.",
    price: 250,
    discountPrice: 210,
    image: "https://images.unsplash.com/photo-1614777986387-015c24884c96?w=800&auto=format&fit=crop&q=80",
    unit: "pack",
    stock: 40,
    isAvailable: true,
  },

  // Bakery
  {
    name: "Rustic Artisan Sourdough Loaf",
    category: "Bakery",
    description: "Slow-fermented naturally leavened sourdough bread with crunchy blistered crust and soft airy crumb.",
    price: 150,
    discountPrice: 125,
    image: "https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=800&auto=format&fit=crop&q=80",
    unit: "piece",
    stock: 35,
    isAvailable: true,
  },
];

const recipesData = [
  {
    title: "Signature Neon Tonkotsu Ramen",
    description: "Ultra-rich pork and marrow bone broth, alkaline ramen noodles, charred chashu pork, seasoned soft-boiled ramen egg, and toasted nori.",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
    cookingTime: 25,
    servings: 2,
    difficulty: "Medium",
    category: "Japanese",
    ingredients: [
      { name: "Japanese Handmade Ramen Noodles", quantity: 1, unit: "pack" },
      { name: "Fresh Chicken Breast (Tender Cut)", quantity: 250, unit: "gram" },
      { name: "Farm Fresh Brown Eggs (Pack of 12)", quantity: 2, unit: "piece" },
      { name: "Crisp Spring Onions & Scallions", quantity: 1, unit: "pack" },
      { name: "Artisanal Chili Crisp & Rayu Oil", quantity: 1, unit: "piece" },
    ],
    instructions: [
      "Bring 500ml water or broth to a rolling boil and simmer the seasonings.",
      "Soft-boil the eggs for 6 minutes and 30 seconds, then place immediately into ice water.",
      "Boil ramen noodles for 2-3 minutes until springy with an al-dente bite.",
      "Pour hot broth into deep bowls, fold noodles neatly, arrange sliced chicken or chashu, halved soft-boiled egg, and top with sliced scallions and a drizzle of spicy chili oil.",
    ],
  },
  {
    title: "Fiery Butter Chicken & Fragrant Rice",
    description: "Succulent marinated chicken simmered in a velvety spiced tomato, cream, and butter sauce served with aged basmati rice.",
    image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=800&auto=format&fit=crop&q=80",
    cookingTime: 30,
    servings: 3,
    difficulty: "Easy",
    category: "Indian",
    ingredients: [
      { name: "Fresh Chicken Breast (Tender Cut)", quantity: 500, unit: "gram" },
      { name: "Pure Farm Fresh Whole Milk", quantity: 200, unit: "ml" },
      { name: "Red Cherry Tomatoes", quantity: 200, unit: "gram" },
      { name: "Royal Aged Basmati Rice", quantity: 1, unit: "kg" },
    ],
    instructions: [
      "Marinate chicken cubes with yogurt, garlic, ginger and mild spices for 15 minutes.",
      "Pan-sear chicken in butter until lightly charred on all edges.",
      "Blend ripe tomatoes with spices and simmer with cream and butter until silky.",
      "Combine chicken with gravy, simmer for 10 minutes, and serve piping hot with fragrant basmati rice.",
    ],
  },
  {
    title: "Spicy Garlic Butter King Prawns",
    description: "Jumbo king prawns flash-sautéed in golden garlic butter, crushed chili flakes, and fresh lemon herb dressing.",
    image: "https://images.unsplash.com/photo-1559742811-822873691df8?w=800&auto=format&fit=crop&q=80",
    cookingTime: 15,
    servings: 2,
    difficulty: "Easy",
    category: "Seafood",
    ingredients: [
      { name: "Fresh King Prawns (Cleaned & Deveined)", quantity: 400, unit: "gram" },
      { name: "Artisanal Chili Crisp & Rayu Oil", quantity: 1, unit: "piece" },
      { name: "Crisp Spring Onions & Scallions", quantity: 1, unit: "pack" },
    ],
    instructions: [
      "Pat prawns dry with paper towels and season with sea salt and black pepper.",
      "Melt butter in a smoking hot skillet with minced garlic and chili flakes.",
      "Sear prawns for 2 minutes on each side until curled and opaque pink.",
      "Garnish with chopped scallions, drizzle with chili oil, and serve with sourdough bread.",
    ],
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/recipe_to_cart";
  console.log("Connecting to:", uri);
  await mongoose.connect(uri);
  console.log("MongoDB Connected Successfully!");

  // 1. Seed Categories
  const catDocs = {};
  for (const cat of categoriesData) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      cat,
      { upsert: true, new: true }
    );
    catDocs[cat.name] = doc._id;
  }
  console.log(`Seeded ${categoriesData.length} categories.`);

  // 2. Seed Products
  await Product.deleteMany({});
  const productsToInsert = productsData.map((p) => ({
    ...p,
    category: catDocs[p.category] || Object.values(catDocs)[0],
  }));
  const insertedProducts = await Product.insertMany(productsToInsert);
  console.log(`Seeded ${insertedProducts.length} high-quality products.`);

  // 3. Seed Recipes
  try {
    await Recipe.deleteMany({});
    await Recipe.insertMany(recipesData);
    console.log(`Seeded ${recipesData.length} delicious recipes.`);
  } catch (err) {
    console.log("Recipe model note:", err.message);
  }

  console.log("Database successfully seeded with realistic Cyberpunk Neon food items!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding Error:", err);
  process.exit(1);
});
