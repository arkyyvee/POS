import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";
import Sale from "../models/Sale.js";

const makeReceiptNumber = () => {
  const stamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
  return `POS-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
};

export const createSale = asyncHandler(async (req, res) => {
  const { items, discount = 0, paymentMethod, amountPaid, taxRate = 0.12 } = req.body;

  if (!items?.length) {
    res.status(400);
    throw new Error("Cart items are required");
  }

  if (!["Cash", "GCash", "Card"].includes(paymentMethod)) {
    res.status(400);
    throw new Error("A valid payment method is required");
  }

  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const saleItems = items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      const error = new Error("One or more products were not found");
      error.statusCode = 404;
      throw error;
    }

    if (item.quantity < 1) {
      const error = new Error("Item quantity must be at least 1");
      error.statusCode = 400;
      throw error;
    }

    if (product.stock < item.quantity) {
      const error = new Error(`Insufficient stock for ${product.name}`);
      error.statusCode = 400;
      throw error;
    }

    return {
      product: product._id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity
    };
  });

  const subtotal = saleItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const cleanDiscount = Math.min(Number(discount) || 0, subtotal);
  const tax = Number(((subtotal - cleanDiscount) * taxRate).toFixed(2));
  const total = Number((subtotal - cleanDiscount + tax).toFixed(2));
  const paid = Number(amountPaid);

  if (Number.isNaN(paid) || paid < total) {
    res.status(400);
    throw new Error("Amount paid must cover the total");
  }

  const sale = await Sale.create({
    receiptNumber: makeReceiptNumber(),
    cashier: req.user._id,
    items: saleItems,
    subtotal,
    tax,
    discount: cleanDiscount,
    total,
    paymentMethod,
    amountPaid: paid,
    change: Number((paid - total).toFixed(2))
  });

  await Promise.all(
    saleItems.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
    )
  );

  const populatedSale = await Sale.findById(sale._id).populate("cashier", "name email");
  res.status(201).json(populatedSale);
});

export const getSales = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const query = {};

  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  const sales = await Sale.find(query).populate("cashier", "name email").sort({ createdAt: -1 });
  res.json(sales);
});

export const getSaleById = asyncHandler(async (req, res) => {
  const sale = await Sale.findById(req.params.id).populate("cashier", "name email");
  if (!sale) {
    res.status(404);
    throw new Error("Sale not found");
  }
  res.json(sale);
});
