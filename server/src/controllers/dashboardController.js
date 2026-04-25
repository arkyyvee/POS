import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";
import Sale from "../models/Sale.js";

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [salesSummary] = await Sale.aggregate([
    { $match: { status: "paid" } },
    {
      $group: {
        _id: null,
        totalSales: { $sum: "$total" },
        totalOrders: { $sum: 1 }
      }
    }
  ]);

  const [totalProducts, lowStockProducts, recentTransactions, dailySales] = await Promise.all([
    Product.countDocuments({ isActive: true }),
    Product.find({
      isActive: true,
      $expr: { $lte: ["$stock", "$lowStockThreshold"] }
    }).sort({ stock: 1 }).limit(8),
    Sale.find({ status: "paid" }).populate("cashier", "name").sort({ createdAt: -1 }).limit(6),
    Sale.aggregate([
      { $match: { status: "paid" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$total" },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 7 }
    ])
  ]);

  res.json({
    totalSales: salesSummary?.totalSales || 0,
    totalOrders: salesSummary?.totalOrders || 0,
    totalProducts,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    recentTransactions,
    dailySales: dailySales.map((day) => ({ date: day._id, total: day.total, orders: day.orders }))
  });
});
