const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const mongoose = require("mongoose");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

const addShopGroceries = async () => {
  try {
    console.log("Connecting to MongoDB...");
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/recipe-to-cart";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB.");

    const shops = await User.find({ role: "shop" });
    if (!shops.length) {
      console.log("No shop accounts found.");
      process.exit(1);
    }

    const categories = await Category.find({});
    const getCatId = (name) => {
      const match = categories.find((c) => c.name.toLowerCase().includes(name.toLowerCase()));
      return match ? match._id : categories[0]?._id;
    };

    // Comprehensive grocery stock list across multiple categories
    const groceries = [
      {
        name: "Fresh Whole Milk (1 Litre Pouch)",
        description: "Farm fresh pasteurized and homogenized full cream milk with 6% fat, rich in calcium and natural proteins.",
        price: 68,
        discountPrice: 62,
        categoryName: "Dairy & Eggs",
        unit: "litre",
        stock: 120,
        image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.2,
      },
      {
        name: "Amul Salted Butter (500g Pack)",
        description: "Pure cow and buffalo milk butter, perfectly salted for morning toasts, parathas, and gourmet cooking.",
        price: 275,
        discountPrice: 255,
        categoryName: "Dairy & Eggs",
        unit: "piece",
        stock: 65,
        image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.2,
      },
      {
        name: "Organic Red Onions (1kg)",
        description: "Crisp and pungent organically harvested dry red onions, essential foundation for curries, salads and biryanis.",
        price: 45,
        discountPrice: 38,
        categoryName: "Vegetables",
        unit: "kg",
        stock: 150,
        image: "https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.5,
      },
      {
        name: "Farm Fresh Ripe Tomatoes (1kg)",
        description: "Juicy, vine-ripened red country tomatoes picked fresh daily from rural greenhouse farms.",
        price: 40,
        discountPrice: 32,
        categoryName: "Vegetables",
        unit: "kg",
        stock: 140,
        image: "https://images.unsplash.com/photo-1546470427-0d4db154ceb7?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.4,
      },
      {
        name: "Fresh Green Coriander & Mint Bunch",
        description: "Fragrant, freshly plucked coriander leaves and cooling spearmint bundle for refreshing chutneys and garnishes.",
        price: 30,
        discountPrice: 24,
        categoryName: "Vegetables",
        unit: "pack",
        stock: 90,
        image: "https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.1,
      },
      {
        name: "Aashirvaad Shudh Chakki Atta (10kg)",
        description: "100% pure whole wheat grain flour stone-ground to perfection, yielding soft, fluffy rotis and chapatis.",
        price: 480,
        discountPrice: 435,
        categoryName: "Grains & Noodles",
        unit: "kg",
        stock: 40,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80",
        preparationTime: 10,
        distanceKm: 1.8,
      },
      {
        name: "Fortune Sunlite Refined Sunflower Oil (1 Litre)",
        description: "Enriched with Vitamin A and D, light, odor-free and high smoke point vegetable oil for daily healthy frying.",
        price: 155,
        discountPrice: 139,
        categoryName: "Spices & Sauces",
        unit: "litre",
        stock: 75,
        image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.3,
      },
      {
        name: "Tata Salt Vacuum Evaporated (1kg)",
        description: "India's trusted iodized white cooking salt, guaranteed pure and free-flowing for optimal thyroid health.",
        price: 28,
        discountPrice: 25,
        categoryName: "Spices & Sauces",
        unit: "kg",
        stock: 200,
        image: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.0,
      },
      {
        name: "Robusta Sweet Golden Bananas (1 Dozen)",
        description: "Naturally ripened sweet Cavendish bananas packed with dietary potassium and instant energy.",
        price: 60,
        discountPrice: 48,
        categoryName: "Fruits",
        unit: "piece",
        stock: 85,
        image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.2,
      },
      {
        name: "Kashmiri Red Chilli Powder (200g)",
        description: "Mild heat with vibrant naturally deep red hue, finely ground from sun-dried Kashmiri chilies.",
        price: 95,
        discountPrice: 82,
        categoryName: "Spices & Sauces",
        unit: "gram",
        stock: 110,
        image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.6,
      },
      {
        name: "Fresh Cottage Cheese Paneer (200g Block)",
        description: "Soft, spongy malai paneer cut from fresh whole cow milk, excellent for shahi paneer and tikkas.",
        price: 105,
        discountPrice: 92,
        categoryName: "Dairy & Eggs",
        unit: "piece",
        stock: 50,
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.3,
      },
      {
        name: "Organic Shimla Red Apples (1kg)",
        description: "Crisp and juicy sweet Himalayan apples handpicked from Himachal Pradesh orchards.",
        price: 180,
        discountPrice: 155,
        categoryName: "Fruits",
        unit: "kg",
        stock: 45,
        image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&auto=format&fit=crop&q=80",
        preparationTime: 5,
        distanceKm: 1.7,
      },
    ];

    // Distribute groceries to all registered grocery shop accounts
    for (const s of shops) {
      console.log(`\nAdding grocery inventory for: "${s.shopName || s.name}" (${s.email})...`);
      for (const item of groceries) {
        const existing = await Product.findOne({ name: item.name, owner: s._id });
        if (!existing) {
          await Product.create({
            name: item.name,
            description: item.description,
            price: item.price,
            discountPrice: item.discountPrice,
            category: getCatId(item.categoryName),
            unit: item.unit,
            stock: item.stock,
            isAvailable: true,
            image: item.image,
            preparationTime: item.preparationTime,
            distanceKm: item.distanceKm,
            owner: s._id,
          });
          console.log(`  + Stocked: ${item.name} (${item.stock} ${item.unit})`);
        } else {
          existing.stock = item.stock;
          existing.isAvailable = true;
          await existing.save();
          console.log(`  ✓ Updated stock: ${item.name} (${item.stock} ${item.unit})`);
        }
      }
    }

    console.log("\n✨ Grocery inventory stocked successfully across all shops!");
    process.exit(0);
  } catch (err) {
    console.error("Error adding groceries:", err);
    process.exit(1);
  }
};

addShopGroceries();
