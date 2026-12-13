require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const updateImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    // High resolution, direct-loading food photography images
    const updates = [
      {
        name: "Gulab Jamun with Rabdi (2 pcs)",
        // Beautiful, delicious authentic Indian Gulab Jamun in sweet syrup
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&auto=format&fit=crop&q=80",
      },
      {
        name: "Tandoori Chicken Platter (Half)",
        // Sizzling authentic roasted red tandoori chicken with lemon & coriander garnish
        image: "https://images.unsplash.com/photo-1628294895950-9805252327bc?w=800&auto=format&fit=crop&q=80",
      },
    ];

    for (const u of updates) {
      const res = await Product.updateMany({ name: u.name }, { $set: { image: u.image } });
      console.log(`Updated "${u.name}": matched ${res.matchedCount}, modified ${res.modifiedCount}`);
    }

    console.log("✅ Images updated successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error updating images:", err);
    process.exit(1);
  }
};

updateImages();
