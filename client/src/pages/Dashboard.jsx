import { AlertTriangle, Boxes, CreditCard, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/axios";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";
import StatCard from "../components/StatCard";
import { formatCurrency, formatDate } from "../utils/currency";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading dashboard" />;

  const maxDay = Math.max(...(stats.dailySales.map((day) => day.total) || [1]), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Dashboard</h1>
        <p className="text-sm text-slate-500">Monitor sales, inventory, and recent store activity.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CreditCard} label="Total sales" value={formatCurrency(stats.totalSales)} tone="brand" />
        <StatCard icon={Boxes} label="Products" value={stats.totalProducts} tone="blue" />
        <StatCard icon={ReceiptText} label="Orders" value={stats.totalOrders} tone="coral" />
        <StatCard icon={AlertTriangle} label="Low stock" value={stats.lowStockCount} tone="amber" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-950">Sales trend</h2>
            <span className="text-xs font-semibold uppercase text-slate-400">Last recorded days</span>
          </div>
          {stats.dailySales.length ? (
            <div className="flex h-64 items-end gap-3">
              {stats.dailySales.map((day) => (
                <div className="flex flex-1 flex-col items-center gap-2" key={day.date}>
                  <div className="flex h-52 w-full items-end rounded-lg bg-slate-100 p-1">
                    <div
                      className="w-full rounded-md bg-brand"
                      style={{ height: `${Math.max((day.total / maxDay) * 100, 8)}%` }}
                      title={formatCurrency(day.total)}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">{day.date.slice(5)}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No sales yet" message="Completed checkouts will appear in this chart." />
          )}
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Low stock alerts</h2>
          <div className="mt-4 space-y-3">
            {stats.lowStockProducts.length ? (
              stats.lowStockProducts.map((product) => (
                <div className="flex items-center justify-between rounded-lg bg-amber-50 px-4 py-3" key={product._id}>
                  <div>
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{product.category}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-amber-700">{product.stock}</span>
                </div>
              ))
            ) : (
              <EmptyState title="Stock looks healthy" message="Low-stock items will appear here." />
            )}
          </div>
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">Recent transactions</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-3">Receipt</th>
                <th>Cashier</th>
                <th>Payment</th>
                <th>Date</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentTransactions.map((sale) => (
                <tr className="border-b border-slate-100 last:border-0" key={sale._id}>
                  <td className="py-3 font-semibold text-slate-900">{sale.receiptNumber}</td>
                  <td>{sale.cashier?.name || "Admin"}</td>
                  <td>{sale.paymentMethod}</td>
                  <td>{formatDate(sale.createdAt)}</td>
                  <td className="text-right font-bold">{formatCurrency(sale.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
