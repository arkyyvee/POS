import mongoose from "mongoose";

const saleItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, unique: true },
    orderType: { type: String, enum: ["Dine-in", "Takeout"], default: "Dine-in" },
    cashier: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [saleItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["Cash", "GCash", "Card"], required: true },
    amountPaid: { type: Number, required: true, min: 0 },
    change: { type: Number, required: true, min: 0, default: 0 },
    status: { type: String, enum: ["paid", "void"], default: "paid" }
  },
  { timestamps: true }
);

const Sale = mongoose.model("Sale", saleSchema);
export default Sale;
