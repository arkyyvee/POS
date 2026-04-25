import asyncHandler from "express-async-handler";
import MenuItem, { cafeCategories } from "../models/MenuItem.js";

export const getMenuItems = asyncHandler(async (req, res) => {
  const { search = "", category = "", status = "" } = req.query;
  const query = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } }
    ];
  }

  if (category) query.category = category;
  if (status) query.status = status;

  const menuItems = await MenuItem.find(query).sort({ category: 1, name: 1 });
  res.json(menuItems);
});

export const getCafeCategories = (_req, res) => {
  res.json(cafeCategories);
};

export const createMenuItem = asyncHandler(async (req, res) => {
  const { name, sku, category, price, stock, lowStockThreshold, description, imageUrl, status } = req.body;

  if (!name || !sku || !category || price === undefined || stock === undefined) {
    res.status(400);
    throw new Error("Name, SKU, category, price, and stock are required");
  }

  if (!cafeCategories.includes(category)) {
    res.status(400);
    throw new Error("Please choose a valid cafe category");
  }

  const duplicate = await MenuItem.findOne({ sku: sku.toUpperCase() });
  if (duplicate) {
    res.status(409);
    throw new Error("A menu item with this SKU already exists");
  }

  const menuItem = await MenuItem.create({
    name,
    sku,
    category,
    price,
    stock,
    lowStockThreshold,
    description,
    imageUrl,
    status
  });

  res.status(201).json(menuItem);
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id);
  if (!menuItem) {
    res.status(404);
    throw new Error("Menu item not found");
  }

  const nextSku = req.body.sku?.toUpperCase();
  if (nextSku && nextSku !== menuItem.sku) {
    const duplicate = await MenuItem.findOne({ sku: nextSku });
    if (duplicate) {
      res.status(409);
      throw new Error("A menu item with this SKU already exists");
    }
  }

  if (req.body.category && !cafeCategories.includes(req.body.category)) {
    res.status(400);
    throw new Error("Please choose a valid cafe category");
  }

  Object.assign(menuItem, req.body);
  const updated = await menuItem.save();
  res.json(updated);
});

export const deleteMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id);
  if (!menuItem) {
    res.status(404);
    throw new Error("Menu item not found");
  }

  menuItem.isActive = false;
  await menuItem.save();
  res.json({ message: "Menu item deleted" });
});
