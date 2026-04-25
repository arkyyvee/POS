import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";

export const getProducts = asyncHandler(async (req, res) => {
  const { search = "", category = "" } = req.query;
  const query = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } }
    ];
  }

  if (category) query.category = category;

  const products = await Product.find(query).sort({ createdAt: -1 });
  res.json(products);
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, category, price, stock, lowStockThreshold, description } = req.body;

  if (!name || !sku || !category || price === undefined || stock === undefined) {
    res.status(400);
    throw new Error("Name, SKU, category, price, and stock are required");
  }

  const duplicate = await Product.findOne({ sku: sku.toUpperCase() });
  if (duplicate) {
    res.status(409);
    throw new Error("A product with this SKU already exists");
  }

  const product = await Product.create({
    name,
    sku,
    category,
    price,
    stock,
    lowStockThreshold,
    description
  });

  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const nextSku = req.body.sku?.toUpperCase();
  if (nextSku && nextSku !== product.sku) {
    const duplicate = await Product.findOne({ sku: nextSku });
    if (duplicate) {
      res.status(409);
      throw new Error("A product with this SKU already exists");
    }
  }

  Object.assign(product, req.body);
  const updated = await product.save();
  res.json(updated);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  product.isActive = false;
  await product.save();
  res.json({ message: "Product deleted" });
});
