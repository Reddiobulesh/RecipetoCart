require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const Category = require('./models/Category');

const dummyProducts = [
  {
    name: "Fresh Avocado",
    description: "Ripe, buttery avocado – perfect for guacamole.",
    price: 2.99,
    discountPrice: null,
    image: "/images/real_image.png",
    unit: "piece",
    stock: 120,
    category: "Vegetables",
  },
  {
    name: "Organic Apple",
    description: "Crisp, sweet organic apples.",
    price: 3.49,
    discountPrice: 2.99,
    image: "/images/real_image.png",
    unit: "kg",
    stock: 80,
    category: "Fruits",
  },
  {
    name: "Whole Milk",
    description: "Fresh dairy milk, 1 L.",
    price: 1.99,
    discountPrice: null,
    image: "/images/real_image.png",
    unit: "litre",
    stock: 200,
    category: "Dairy",
  },
  {
    name: "Brown Rice",
    description: "High‑fiber brown rice, 5 kg bag.",
    price: 8.99,
    discountPrice: 7.99,
    image: "/images/real_image.png",
    unit: "kg",
    stock: 60,
    category: "Grains",
  },
  {
    name: "Spicy Chili Powder",
    description: "Finely ground, ideal for curries.",
    price: 1.79,
    discountPrice: null,
    image: "/images/real_image.png",
    unit: "pack",
    stock: 150,
    category: "Spices",
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/recipe_to_cart');
  console.log('MongoDB connected');

  // Ensure categories exist
  const catNames = [...new Set(dummyProducts.map(p => p.category))];
  const categoryDocs = await Promise.all(
    catNames.map(name =>
      Category.findOneAndUpdate({ name }, { name }, { upsert: true, new: true })
    )
  );
  const catMap = {};
  categoryDocs.forEach(c => (catMap[c.name] = c._id));

  // Replace any existing dummy items
  await Product.deleteMany({ name: { $in: dummyProducts.map(p => p.name) } });
  const products = dummyProducts.map(p => ({ ...p, category: catMap[p.category] }));
  await Product.insertMany(products);
  console.log('Dummy products seeded');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
