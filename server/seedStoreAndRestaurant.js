require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

const seedStoreAndRestaurant = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    const hashedPassword = await bcrypt.hash("Password123", 12);

    // 1. Ensure Restaurant Owner User exists
    let restaurantOwner = await User.findOne({ email: "restaurant@neonramen.com" });
    if (!restaurantOwner) {
      restaurantOwner = await User.create({
        name: "Kenji Sato",
        email: "restaurant@neonramen.com",
        password: hashedPassword,
        phone: "+91 9876543210",
        role: "restaurant",
        restaurantName: "Tokyo Cyber Ramen & Bowls",
        restaurantAddress: "Shop 12, Food District, Neon City",
        isActive: true,
      });
      console.log("✅ Restaurant Owner created: restaurant@neonramen.com / Password123");
    } else {
      console.log("ℹ️ Restaurant Owner already exists: restaurant@neonramen.com");
    }

    // 2. Ensure Shop Owner User exists
    let shopOwner = await User.findOne({ email: "shop@neonmart.com" });
    if (!shopOwner) {
      shopOwner = await User.create({
        name: "Priya Sharma",
        email: "shop@neonmart.com",
        password: hashedPassword,
        phone: "+91 9876543211",
        role: "shop",
        shopName: "Green Valley Organic Grocery Mart",
        shopAddress: "Plot 45, Market Square, Central Lane",
        isActive: true,
      });
      console.log("✅ Shop Owner created: shop@neonmart.com / Password123");
    } else {
      console.log("ℹ️ Shop Owner already exists: shop@neonmart.com");
    }

    // 3. Find or Create Categories
    const categories = await Category.find({});
    const getCatId = (name) => {
      const match = categories.find((c) => c.name.toLowerCase().includes(name.toLowerCase()));
      return match ? match._id : categories[0]?._id;
    };

    // 4. Seed Restaurant Dishes
    const restaurantDishes = [
      {
        name: "Signature Spicy Tonkotsu Ramen",
        description: "Rich pork and bone marrow broth simmered for 18 hours, served with tender chashu pork, seasoned bamboo shoots, and molten ramen egg.",
        price: 349,
        discountPrice: 299,
        categoryName: "Ramen & Bowls",
        unit: "piece",
        stock: 35,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80",
        owner: restaurantOwner._id,
      },
      {
        name: "Black Garlic Shoyu Ramen",
        description: "Dark, aromatic shoyu soup infused with scorched black garlic oil, hand-pulled wavy noodles, and nori seaweed.",
        price: 329,
        discountPrice: 289,
        categoryName: "Ramen & Bowls",
        unit: "piece",
        stock: 25,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=800&auto=format&fit=crop&q=80",
        owner: restaurantOwner._id,
      },
      {
        name: "Crispy Gyoza Dumplings (6 pcs)",
        description: "Pan-fried Japanese dumplings stuffed with minced chicken, spring onions, ginger, and garlic, served with citrus chili dip.",
        price: 219,
        discountPrice: 189,
        categoryName: "Ramen & Bowls",
        unit: "piece",
        stock: 50,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&auto=format&fit=crop&q=80",
        owner: restaurantOwner._id,
      },
      {
        name: "Chashu Pork Rice Bowl (Donburi)",
        description: "Caramelized braised pork belly slices layered over steaming jasmine rice, drizzled with sweet tare glaze.",
        price: 279,
        discountPrice: 249,
        categoryName: "Non-Veg & Meats",
        unit: "piece",
        stock: 40,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80",
        owner: restaurantOwner._id,
      },
      {
        name: "Matcha Iced Boba Latte",
        description: "Ceremonial grade Uji green tea matcha whisked with fresh chilled oat milk and chewy tapioca pearls.",
        price: 189,
        discountPrice: 159,
        categoryName: "Bakery",
        unit: "piece",
        stock: 60,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&auto=format&fit=crop&q=80",
        owner: restaurantOwner._id,
      },
    ];

    for (const dish of restaurantDishes) {
      const existing = await Product.findOne({ name: dish.name });
      if (!existing) {
        await Product.create({
          name: dish.name,
          description: dish.description,
          price: dish.price,
          discountPrice: dish.discountPrice,
          category: getCatId(dish.categoryName),
          unit: dish.unit,
          stock: dish.stock,
          isAvailable: dish.isAvailable,
          image: dish.image,
          owner: dish.owner,
        });
        console.log(`+ Added Restaurant Item: ${dish.name}`);
      } else {
        existing.owner = restaurantOwner._id;
        await existing.save();
        console.log(`✓ Updated Restaurant Item owner: ${dish.name}`);
      }
    }

    // 5. Seed Grocery Shop Items
    const groceryItems = [
      {
        name: "Fresh Farm Organic Eggs (Pack of 12)",
        description: "Free-range, protein-rich golden yolk eggs delivered straight from local organic poultry farms.",
        price: 110,
        discountPrice: 95,
        categoryName: "Dairy & Eggs",
        unit: "pack",
        stock: 80,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?w=800&auto=format&fit=crop&q=80",
        owner: shopOwner._id,
      },
      {
        name: "Alphonso Fresh Mangoes (1kg)",
        description: "Naturally ripened sweet and juicy Ratnagiri Alphonso mangoes, handpicked for export grade quality.",
        price: 349,
        discountPrice: 299,
        categoryName: "Fruits",
        unit: "kg",
        stock: 45,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&auto=format&fit=crop&q=80",
        owner: shopOwner._id,
      },
      {
        name: "Crisp Bok Choy & Asian Greens (500g)",
        description: "Hydrated, pesticide-free fresh Chinese cabbage and baby bok choy perfect for stir fry and broths.",
        price: 85,
        discountPrice: 69,
        categoryName: "Vegetables",
        unit: "gram",
        stock: 55,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80",
        owner: shopOwner._id,
      },
      {
        name: "Artisan Sourdough Loaf (400g)",
        description: "Slow-fermented artisan sourdough bread with a crispy golden crust and open airy crumb.",
        price: 140,
        discountPrice: 120,
        categoryName: "Bakery",
        unit: "piece",
        stock: 20,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80",
        owner: shopOwner._id,
      },
      {
        name: "Premium Royal Basmati Rice (5kg)",
        description: "Aged long-grain aromatic basmati rice with fluffy separate grains, ideal for gourmet pulao and biryani.",
        price: 520,
        discountPrice: 475,
        categoryName: "Grains & Noodles",
        unit: "kg",
        stock: 30,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80",
        owner: shopOwner._id,
      },
      {
        name: "Fermented Red Miso Paste (500g)",
        description: "Traditional savory umami red soybean miso paste, aged naturally for deep robust seasoning in stews and soups.",
        price: 260,
        discountPrice: 225,
        categoryName: "Spices & Sauces",
        unit: "gram",
        stock: 40,
        isAvailable: true,
        image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80",
        owner: shopOwner._id,
      },
    ];

    for (const item of groceryItems) {
      const existing = await Product.findOne({ name: item.name });
      if (!existing) {
        await Product.create({
          name: item.name,
          description: item.description,
          price: item.price,
          discountPrice: item.discountPrice,
          category: getCatId(item.categoryName),
          unit: item.unit,
          stock: item.stock,
          isAvailable: item.isAvailable,
          image: item.image,
          owner: item.owner,
        });
        console.log(`+ Added Grocery Item: ${item.name}`);
      } else {
        existing.owner = shopOwner._id;
        await existing.save();
        console.log(`✓ Updated Grocery Item owner: ${item.name}`);
      }
    }

    console.log("✨ Seeding completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
};

seedStoreAndRestaurant();
