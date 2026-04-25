import mongoose from "mongoose";

const cafeCategories = ["Coffee", "Non-Coffee", "Pastries", "Meals", "Add-ons"];

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "", trim: true },
    category: { type: String, enum: cafeCategories, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    status: { type: String, enum: ["Available", "Unavailable"], default: "Available" },
    imageUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

menuItemSchema.virtual("isLowStock").get(function isLowStock() {
  return this.status === "Available" && this.stock <= this.lowStockThreshold;
});

menuItemSchema.set("toJSON", { virtuals: true });
menuItemSchema.set("toObject", { virtuals: true });

const MenuItem = mongoose.model("MenuItem", menuItemSchema);
export { cafeCategories };
export default MenuItem;
