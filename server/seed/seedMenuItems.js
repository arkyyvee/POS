import dotenv from "dotenv";
import mongoose from "mongoose";
import MenuItem from "../models/MenuItem.js";
import User from "../models/User.js";

dotenv.config();

const menuItems = [
  {
    name: "Classic Americano",
    sku: "COF-001",
    category: "Coffee",
    price: 95,
    stock: 45,
    lowStockThreshold: 8,
    description: "Bold espresso topped with hot water.",
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Spanish Latte",
    sku: "COF-002",
    category: "Coffee",
    price: 145,
    stock: 28,
    lowStockThreshold: 6,
    description: "Creamy espresso with milk and a condensed milk finish.",
    imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Matcha Milk",
    sku: "NCF-001",
    category: "Non-Coffee",
    price: 150,
    stock: 20,
    lowStockThreshold: 5,
    description: "Earthy matcha blended with fresh milk.",
    imageUrl: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Butter Croissant",
    sku: "PAS-001",
    category: "Pastries",
    price: 110,
    stock: 12,
    lowStockThreshold: 4,
    description: "Flaky, buttery croissant baked fresh.",
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Chicken Pesto Panini",
    sku: "MEA-001",
    category: "Meals",
    price: 220,
    stock: 10,
    lowStockThreshold: 3,
    description: "Pressed sandwich with chicken, pesto, and mozzarella.",
    imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Extra Espresso Shot",
    sku: "ADD-001",
    category: "Add-ons",
    price: 45,
    stock: 50,
    lowStockThreshold: 10,
    description: "Add a richer coffee kick to any drink.",
    imageUrl: "https://images.unsplash.com/photo-1494314671902-399b18174975?auto=format&fit=crop&w=600&q=80"
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    await MenuItem.deleteMany();
    await MenuItem.insertMany(menuItems);

    const adminEmail = "admin@beanpos.local";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: "BeanPOS Admin",
        email: adminEmail,
        password: "password123"
      });
    }

    console.log("BeanPOS seed data imported");
    console.log("Demo login: admin@beanpos.local / password123");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();
