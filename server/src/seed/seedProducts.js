import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import User from "../models/User.js";

dotenv.config();

const products = [
  { name: "Brewed Coffee", sku: "CAF-001", category: "Beverages", price: 65, stock: 42, lowStockThreshold: 8 },
  { name: "Iced Latte", sku: "CAF-002", category: "Beverages", price: 120, stock: 24, lowStockThreshold: 6 },
  { name: "Pandesal Sandwich", sku: "FOOD-001", category: "Bakery", price: 85, stock: 18, lowStockThreshold: 5 },
  { name: "Chocolate Muffin", sku: "FOOD-002", category: "Bakery", price: 95, stock: 9, lowStockThreshold: 5 },
  { name: "Bottled Water", sku: "CON-001", category: "Convenience", price: 30, stock: 60, lowStockThreshold: 10 },
  { name: "Banana Chips", sku: "CON-002", category: "Snacks", price: 55, stock: 4, lowStockThreshold: 6 },
  { name: "Chicken Rice Meal", sku: "MEAL-001", category: "Meals", price: 155, stock: 15, lowStockThreshold: 4 },
  { name: "Tuna Pasta", sku: "MEAL-002", category: "Meals", price: 145, stock: 12, lowStockThreshold: 4 }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany();
    await Product.insertMany(products);

    const adminEmail = "admin@pos.local";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: "Demo Admin",
        email: adminEmail,
        password: "password123"
      });
    }

    console.log("Seed data imported");
    console.log("Demo login: admin@pos.local / password123");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();
