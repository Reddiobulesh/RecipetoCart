require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

const addRestaurantDishes = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    const restaurants = await User.find({ role: "restaurant" });
    if (!restaurants.length) {
      console.log("No restaurant accounts found.");
      process.exit(1);
    }

    const categories = await Category.find({});
    const getCatId = (name) => {
      const match = categories.find((c) => c.name.toLowerCase().includes(name.toLowerCase()));
      return match ? match._id : categories[0]?._id;
    };

    // Rich menu items covering Biryani, Ramen, Starters, Beverages, and Combos
    const menuItems = [
      {
        name: "Hyderabadi Special Dum Biryani",
        description: "Aromatic basmati rice layered with spiced tender chicken, saffron, ghee, fried onions, and authentic pot-sealed dum flavors.",
        price: 369,
        discountPrice: 319,
        categoryName: "Non-Veg & Meats",
        unit: "piece",
        stock: 50,
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
        preparationTime: 25,
        distanceKm: 2.2,
      },
      {
        name: "Meghana Special Chicken Biryani",
        description: "Chef's signature spicy chicken biryani served with spicy gravy, chilled raita, and boiled egg.",
        price: 389,
        discountPrice: 349,
        categoryName: "Non-Veg & Meats",
        unit: "piece",
        stock: 45,
        image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
        preparationTime: 20,
        distanceKm: 1.9,
      },
      {
        name: "Chicken 65 Crispy Bites",
        description: "Fiery, crispy deep-fried chicken cubes tossed with curry leaves, crushed black pepper, green chilies, and yogurt.",
        price: 249,
        discountPrice: 219,
        categoryName: "Non-Veg & Meats",
        unit: "piece",
        stock: 60,
        image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&auto=format&fit=crop&q=80",
        preparationTime: 15,
        distanceKm: 2.0,
      },
      {
        name: "Paneer Butter Masala Bowl with Jeera Rice",
        description: "Silky cottage cheese cubes simmered in a rich buttery tomato cashew sauce, paired with aromatic cumin basmati rice.",
        price: 289,
        discountPrice: 249,
        categoryName: "Vegetables",
        unit: "piece",
        stock: 40,
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
        preparationTime: 18,
        distanceKm: 2.4,
      },
      {
        name: "Tandoori Chicken Platter (Half)",
        description: "Succulent bone-in chicken marinated in spiced hung yogurt, roasted over burning charcoal clay oven with mint chutney.",
        price: 329,
        discountPrice: 289,
        categoryName: "Non-Veg & Meats",
        unit: "piece",
        stock: 35,
        image: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=800&auto=format&fit=crop&q=80",
        preparationTime: 22,
        distanceKm: 2.5,
      },
      {
        name: "Fire Dragon Spicy Ramen",
        description: "Fiery habanero chili oil, rich red miso broth, springy artisan wheat noodles, crispy garlic chips, and wood ear mushrooms.",
        price: 349,
        discountPrice: 299,
        categoryName: "Ramen & Bowls",
        unit: "piece",
        stock: 30,
        image: "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=800&auto=format&fit=crop&q=80",
        preparationTime: 15,
        distanceKm: 1.8,
      },
      {
        name: "Garlic Butter Naan (2 pcs)",
        description: "Traditional soft and pillowy leavened flatbread brushed with roasted garlic butter and fresh coriander.",
        price: 99,
        discountPrice: 79,
        categoryName: "Bakery",
        unit: "piece",
        stock: 80,
        image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&auto=format&fit=crop&q=80",
        preparationTime: 10,
        distanceKm: 2.1,
      },
      {
        name: "Gulab Jamun with Rabdi (2 pcs)",
        description: "Warm, melt-in-the-mouth fried milk dough dumplings soaked in fragrant cardamom rose syrup, topped with thick rabdi.",
        price: 139,
        discountPrice: 119,
        categoryName: "Dairy & Eggs",
        unit: "piece",
        stock: 50,
        image: "https://images.unsplash.com/photo-1589119908995-c6837fa14d48?w=800&auto=format&fit=crop&q=80",
        preparationTime: 8,
        distanceKm: 2.0,
      },
    ];

    // Assign dishes across the registered restaurant accounts
    for (const r of restaurants) {
      console.log(`\nAdding menu dishes for restaurant: "${r.restaurantName || r.name}" (${r.email})...`);
      for (const item of menuItems) {
        // Look up by name and owner to avoid duplicating for the same owner
        const existing = await Product.findOne({ name: item.name, owner: r._id });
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
            owner: r._id,
          });
          console.log(`  + Added: ${item.name}`);
        } else {
          console.log(`  ✓ Already exists: ${item.name}`);
        }
      }
    }

    console.log("\n✨ All restaurant menu products added successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error adding restaurant dishes:", err);
    process.exit(1);
  }
};

addRestaurantDishes();
