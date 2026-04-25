import { formatCurrency, formatDate } from "../utils/currency";

const Receipt = ({ sale }) => {
  if (!sale) return null;

  return (
    <div id="receipt-print" className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-700">
      <div className="border-b border-dashed border-slate-300 pb-4 text-center">
        <h3 className="text-lg font-bold text-slate-950">BeanPOS</h3>
        <p>Order {sale.receiptNumber}</p>
        <p>{sale.orderType || "Dine-in"}</p>
        <p>{formatDate(sale.createdAt)}</p>
      </div>
      <div className="space-y-3 py-4">
        {sale.items.map((item) => (
          <div className="flex justify-between gap-4" key={`${item.sku}-${item.quantity}`}>
            <div>
              <p className="font-semibold text-slate-900">{item.name}</p>
              <p className="text-xs text-slate-500">
                {item.quantity} x {formatCurrency(item.price)}
              </p>
            </div>
            <p className="font-semibold">{formatCurrency(item.lineTotal)}</p>
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t border-dashed border-slate-300 pt-4">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(sale.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Discount</span>
          <span>{formatCurrency(sale.discount)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span>{formatCurrency(sale.tax)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-slate-950">
          <span>Total</span>
          <span>{formatCurrency(sale.total)}</span>
        </div>
        <div className="flex justify-between">
          <span>{sale.paymentMethod} paid</span>
          <span>{formatCurrency(sale.amountPaid)}</span>
        </div>
        <div className="flex justify-between">
          <span>Change</span>
          <span>{formatCurrency(sale.change)}</span>
        </div>
      </div>
      <p className="mt-5 text-center text-xs font-semibold text-brand">Thank you for visiting BeanPOS Cafe.</p>
    </div>
  );
};

export default Receipt;
