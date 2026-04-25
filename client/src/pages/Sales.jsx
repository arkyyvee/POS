import { Eye, Filter, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";
import { formatCurrency, formatDate } from "../utils/currency";

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [filters, setFilters] = useState({ from: "", to: "" });
  const [loading, setLoading] = useState(true);

  const loadSales = () => {
    setLoading(true);
    api
      .get("/sales", { params: filters })
      .then(({ data }) => setSales(data))
      .finally(() => setLoading(false));
  };

  useEffect(loadSales, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Sales</h1>
        <p className="text-sm text-slate-500">Review cafe orders, receipt details, and payment history.</p>
      </div>
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_1fr_auto]">
        <input className="rounded-lg border border-slate-200 px-3 py-2.5" onChange={(event) => setFilters({ ...filters, from: event.target.value })} type="date" value={filters.from} />
        <input className="rounded-lg border border-slate-200 px-3 py-2.5" onChange={(event) => setFilters({ ...filters, to: event.target.value })} type="date" value={filters.to} />
        <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-semibold text-white hover:bg-teal-800" onClick={loadSales}>
          <Filter className="h-4 w-4" />
          Filter
        </button>
      </div>
      {loading ? (
        <Loading label="Loading sales" />
      ) : sales.length ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th>Items</th>
                <th>Type</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Total</th>
                <th className="text-right pr-5">View</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr className="border-t border-slate-100" key={sale._id}>
                  <td className="px-5 py-4 font-semibold text-slate-950">
                    <span className="inline-flex items-center gap-2">
                      <ReceiptText className="h-4 w-4 text-brand" />
                      {sale.receiptNumber}
                    </span>
                  </td>
                  <td>{sale.items.length}</td>
                  <td>{sale.orderType || "Dine-in"}</td>
                  <td>{sale.paymentMethod}</td>
                  <td>{formatDate(sale.createdAt)}</td>
                  <td className="font-bold">{formatCurrency(sale.total)}</td>
                  <td className="pr-5 text-right">
                    <Link className="inline-flex rounded-lg p-2 text-slate-600 hover:bg-slate-100" to={`/sales/${sale._id}`} aria-label="View sale">
                      <Eye className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No transactions found" message="Complete a checkout or adjust the selected date range." />
      )}
    </div>
  );
};

export default Sales;
