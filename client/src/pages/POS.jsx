import { Camera, Minus, Plus, Printer, Search, ShoppingCart, Trash2, Utensils } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import Receipt from "../components/Receipt";
import { downloadReceiptPdf } from "../services/receiptPdf";
import { formatCurrency } from "../utils/currency";

const categories = ["Coffee", "Non-Coffee", "Pastries", "Meals", "Add-ons"];

const POS = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [orderType, setOrderType] = useState("Dine-in");
  const [amountPaid, setAmountPaid] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const loadMenuItems = () => {
    setLoading(true);
    api
      .get("/menu-items")
      .then(({ data }) => setMenuItems(data))
      .finally(() => setLoading(false));
  };

  useEffect(loadMenuItems, []);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    return menuItems.filter((item) => {
      const matchesSearch = [item.name, item.sku, item.category].some((value) =>
        value.toLowerCase().includes(needle)
      );
      return matchesSearch && (!category || item.category === category);
    });
  }, [menuItems, query, category]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cleanDiscount = Math.min(Number(discount) || 0, subtotal);
  const tax = Number(((subtotal - cleanDiscount) * 0.12).toFixed(2));
  const total = Number((subtotal - cleanDiscount + tax).toFixed(2));

  const addToCart = (item) => {
    setError("");
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem._id === item._id);
      if (existing) {
        if (existing.quantity >= item.stock) return current;
        return current.map((cartItem) =>
          cartItem._id === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      if (item.stock < 1 || item.status !== "Available") return current;
      return [...current, { ...item, quantity: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((current) =>
      current
        .map((item) => {
          if (item._id !== id) return item;
          return { ...item, quantity: Math.min(item.stock, item.quantity + delta) };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const checkout = async () => {
    setError("");
    setCheckingOut(true);
    try {
      const { data } = await api.post("/sales", {
        items: cart.map((item) => ({ menuItemId: item._id, quantity: item.quantity })),
        discount: cleanDiscount,
        paymentMethod,
        orderType,
        amountPaid: Number(amountPaid),
        taxRate: 0.12
      });
      setReceipt(data);
      setCart([]);
      setDiscount(0);
      setAmountPaid("");
      loadMenuItems();
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_430px]">
      <section className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Cafe Checkout</h1>
          <p className="text-sm text-slate-500">Tap menu items, choose dine-in or takeout, and generate a receipt.</p>
        </div>
        <div className="grid gap-3 rounded-lg border border-orange-100 bg-white p-3 shadow-sm md:grid-cols-[1fr_220px]">
          <div className="flex items-center rounded-lg border border-orange-100 bg-latte px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              className="ml-2 w-full bg-transparent outline-none"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search coffee, pastries, meals"
              value={query}
            />
          </div>
          <select
            className="rounded-lg border border-orange-100 bg-latte px-3 py-2.5 outline-none"
            onChange={(event) => setCategory(event.target.value)}
            value={category}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        {loading ? (
          <Loading label="Loading cafe menu" />
        ) : filtered.length ? (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((item) => {
              const unavailable = item.stock < 1 || item.status !== "Available";
              return (
                <button
                  className="overflow-hidden rounded-lg border border-orange-100 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={unavailable}
                  key={item._id}
                  onClick={() => addToCart(item)}
                  type="button"
                >
                  <div className="h-32 bg-orange-50">
                    {item.imageUrl ? (
                      <img className="h-full w-full object-cover" src={item.imageUrl} alt={item.name} />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand">
                        <Camera className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-950">{item.name}</h3>
                        <p className="text-sm text-slate-500">{item.category}</p>
                      </div>
                      <span className="rounded-full bg-latte px-2.5 py-1 text-xs font-bold text-brand">
                        {item.stock}
                      </span>
                    </div>
                    <p className="mt-4 text-xl font-bold text-brand">{formatCurrency(item.price)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No menu items available" message="Add cafe menu items before using checkout." />
        )}
      </section>

      <aside className="h-fit rounded-lg border border-orange-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-950">
            <ShoppingCart className="h-5 w-5" />
            Current order
          </h2>
          <span className="rounded-full bg-latte px-3 py-1 text-xs font-bold text-brand">{cart.length} items</span>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-latte p-1">
          {["Dine-in", "Takeout"].map((type) => (
            <button
              className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-bold ${orderType === type ? "bg-white text-brand shadow-sm" : "text-slate-500"}`}
              key={type}
              onClick={() => setOrderType(type)}
              type="button"
            >
              <Utensils className="h-4 w-4" />
              {type}
            </button>
          ))}
        </div>
        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        <div className="space-y-3">
          {cart.length ? (
            cart.map((item) => (
              <div className="rounded-lg border border-orange-100 p-3" key={item._id}>
                <div className="flex justify-between gap-3">
                  <div className="flex gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-lg bg-orange-50">
                      {item.imageUrl ? <img className="h-full w-full object-cover" src={item.imageUrl} alt={item.name} /> : null}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-950">{item.name}</p>
                      <p className="text-sm text-slate-500">{formatCurrency(item.price)}</p>
                    </div>
                  </div>
                  <button className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" onClick={() => setCart(cart.filter((cartItem) => cartItem._id !== item._id))} type="button" aria-label="Remove item">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button className="rounded-lg border border-orange-100 p-1.5" onClick={() => updateQty(item._id, -1)} type="button" aria-label="Decrease quantity">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-bold">{item.quantity}</span>
                    <button className="rounded-lg border border-orange-100 p-1.5" onClick={() => updateQty(item._id, 1)} type="button" aria-label="Increase quantity">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="font-bold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="Order is empty" message="Tap menu items to add them to this cafe order." />
          )}
        </div>
        <div className="mt-5 space-y-3 border-t border-orange-100 pt-5">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Discount</span>
            <input className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5" min="0" onChange={(event) => setDiscount(event.target.value)} type="number" value={discount} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Payment method</span>
            <select className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5" onChange={(event) => setPaymentMethod(event.target.value)} value={paymentMethod}>
              <option>Cash</option>
              <option>GCash</option>
              <option>Card</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Amount paid</span>
            <input className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5" min="0" onChange={(event) => setAmountPaid(event.target.value)} type="number" value={amountPaid} />
          </label>
          <div className="space-y-2 rounded-lg bg-latte p-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>{formatCurrency(cleanDiscount)}</span></div>
            <div className="flex justify-between"><span>Tax 12%</span><span>{formatCurrency(tax)}</span></div>
            <div className="flex justify-between text-lg font-bold text-slate-950"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>
          <button
            className="w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-[#663224] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!cart.length || checkingOut}
            onClick={checkout}
            type="button"
          >
            {checkingOut ? "Completing..." : "Complete checkout"}
          </button>
        </div>
      </aside>

      <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title="BeanPOS Receipt">
        <Receipt sale={receipt} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700" onClick={() => window.print()} type="button">
            <Printer className="h-4 w-4" />
            Print receipt
          </button>
          <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-[#663224]" onClick={() => downloadReceiptPdf(receipt)} type="button">
            Download PDF
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default POS;
