import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });

    const email = "admin@beanpos.local";
    const existing = await User.findOne({ email });

    if (existing) {
      existing.name = "BeanPOS Admin";
      existing.password = "password123";
      await existing.save();
    } else {
      await User.create({
        name: "BeanPOS Admin",
        email,
        password: "password123"
      });
    }

    console.log("Demo admin is ready:");
    console.log("Email: admin@beanpos.local");
    console.log("Password: password123");
    process.exit(0);
  } catch (error) {
    console.error(`Could not reset demo admin: ${error.message}`);
    process.exit(1);
  }
};

resetAdmin();
