import asyncHandler from "express-async-handler";
import MenuItem from "../models/MenuItem.js";
import Sale from "../models/Sale.js";
import { createReceiptPdfBuffer } from "../utils/receiptPdf.js";

const makeReceiptNumber = () => {
  const stamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
  return `BEAN-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
};

export const createSale = asyncHandler(async (req, res) => {
  const { items, discount = 0, paymentMethod, amountPaid, taxRate = 0.12, orderType = "Dine-in" } = req.body;

  if (!items?.length) {
    res.status(400);
    throw new Error("Cart items are required");
  }

  if (!["Cash", "GCash", "Card"].includes(paymentMethod)) {
    res.status(400);
    throw new Error("A valid payment method is required");
  }

  if (!["Dine-in", "Takeout"].includes(orderType)) {
    res.status(400);
    throw new Error("Order type must be Dine-in or Takeout");
  }

  const itemIds = items.map((item) => item.menuItemId || item.productId);
  const menuItems = await MenuItem.find({ _id: { $in: itemIds }, isActive: true });
  const menuItemMap = new Map(menuItems.map((menuItem) => [menuItem._id.toString(), menuItem]));

  const saleItems = items.map((item) => {
    const id = item.menuItemId || item.productId;
    const menuItem = menuItemMap.get(id);
    if (!menuItem) {
      const error = new Error("One or more menu items were not found");
      error.statusCode = 404;
      throw error;
    }

    if (menuItem.status !== "Available") {
      const error = new Error(`${menuItem.name} is currently unavailable`);
      error.statusCode = 400;
      throw error;
    }

    if (item.quantity < 1) {
      const error = new Error("Item quantity must be at least 1");
      error.statusCode = 400;
      throw error;
    }

    if (menuItem.stock < item.quantity) {
      const error = new Error(`Insufficient stock for ${menuItem.name}`);
      error.statusCode = 400;
      throw error;
    }

    return {
      menuItem: menuItem._id,
      name: menuItem.name,
      sku: menuItem.sku,
      price: menuItem.price,
      quantity: item.quantity,
      lineTotal: menuItem.price * item.quantity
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
    orderType,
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
      MenuItem.findByIdAndUpdate(item.menuItem, { $inc: { stock: -item.quantity } })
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

export const downloadReceiptPdf = asyncHandler(async (req, res) => {
  const sale = await Sale.findById(req.params.id).populate("cashier", "name email");
  if (!sale) {
    res.status(404);
    throw new Error("Sale not found");
  }

  const pdf = createReceiptPdfBuffer(sale);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${sale.receiptNumber}.pdf"`);
  res.send(pdf);
});
