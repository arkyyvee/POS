import asyncHandler from "express-async-handler";
import MenuItem from "../models/MenuItem.js";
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

  const [totalMenuItems, lowStockItems, recentTransactions, dailySales] = await Promise.all([
    MenuItem.countDocuments({ isActive: true }),
    MenuItem.find({
      isActive: true,
      status: "Available",
      $expr: { $lte: ["$stock", "$lowStockThreshold"] }
    })
      .sort({ stock: 1 })
      .limit(8),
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
    totalMenuItems,
    totalProducts: totalMenuItems,
    lowStockCount: lowStockItems.length,
    lowStockItems,
    lowStockProducts: lowStockItems,
    recentTransactions,
    dailySales: dailySales.map((day) => ({ date: day._id, total: day.total, orders: day.orders }))
  });
});
