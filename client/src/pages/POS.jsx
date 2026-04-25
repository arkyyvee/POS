import { Minus, Plus, Printer, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import Receipt from "../components/Receipt";
import { formatCurrency } from "../utils/currency";

const POS = () => {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const loadProducts = () => {
    setLoading(true);
    api
      .get("/products")
      .then(({ data }) => setProducts(data))
      .finally(() => setLoading(false));
  };

  useEffect(loadProducts, []);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    return products.filter((product) =>
      [product.name, product.sku, product.category].some((value) => value.toLowerCase().includes(needle))
    );
  }, [products, query]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cleanDiscount = Math.min(Number(discount) || 0, subtotal);
  const tax = Number(((subtotal - cleanDiscount) * 0.12).toFixed(2));
  const total = Number((subtotal - cleanDiscount + tax).toFixed(2));

  const addToCart = (product) => {
    setError("");
    setCart((current) => {
      const existing = current.find((item) => item._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) return current;
        return current.map((item) => (item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      if (product.stock < 1) return current;
      return [...current, { ...product, quantity: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((current) =>
      current
        .map((item) => {
          if (item._id !== id) return item;
          const nextQty = Math.min(item.stock, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const checkout = async () => {
    setError("");
    try {
      const { data } = await api.post("/sales", {
        items: cart.map((item) => ({ productId: item._id, quantity: item.quantity })),
        discount: cleanDiscount,
        paymentMethod,
        amountPaid: Number(amountPaid),
        taxRate: 0.12
      });
      setReceipt(data);
      setCart([]);
      setDiscount(0);
      setAmountPaid("");
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <section className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">POS Checkout</h1>
          <p className="text-sm text-slate-500">Select products, review the cart, and complete payment.</p>
        </div>
        <div className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            className="ml-2 w-full outline-none"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
            value={query}
          />
        </div>
        {loading ? (
          <Loading label="Loading catalog" />
        ) : filtered.length ? (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((product) => (
              <button
                className="rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50"
                disabled={product.stock < 1}
                key={product._id}
                onClick={() => addToCart(product)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-950">{product.name}</h3>
                    <p className="text-sm text-slate-500">{product.category}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{product.stock}</span>
                </div>
                <p className="mt-5 text-xl font-bold text-brand">{formatCurrency(product.price)}</p>
              </button>
            ))}
          </div>
        ) : (
          <EmptyState title="No products available" message="Add products before using the checkout screen." />
        )}
      </section>
      <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-950">
            <ShoppingCart className="h-5 w-5" />
            Cart
          </h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{cart.length} items</span>
        </div>
        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        <div className="space-y-3">
          {cart.length ? (
            cart.map((item) => (
              <div className="rounded-lg border border-slate-100 p-3" key={item._id}>
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{item.name}</p>
                    <p className="text-sm text-slate-500">{formatCurrency(item.price)}</p>
                  </div>
                  <button className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" onClick={() => setCart(cart.filter((cartItem) => cartItem._id !== item._id))} aria-label="Remove item">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button className="rounded-lg border border-slate-200 p-1.5" onClick={() => updateQty(item._id, -1)} aria-label="Decrease quantity">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-bold">{item.quantity}</span>
                    <button className="rounded-lg border border-slate-200 p-1.5" onClick={() => updateQty(item._id, 1)} aria-label="Increase quantity">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="font-bold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="Cart is empty" message="Tap products to add them to the current sale." />
          )}
        </div>
        <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Discount</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" min="0" onChange={(event) => setDiscount(event.target.value)} type="number" value={discount} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Payment method</span>
            <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" onChange={(event) => setPaymentMethod(event.target.value)} value={paymentMethod}>
              <option>Cash</option>
              <option>GCash</option>
              <option>Card</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Amount paid</span>
            <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" min="0" onChange={(event) => setAmountPaid(event.target.value)} type="number" value={amountPaid} />
          </label>
          <div className="space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>{formatCurrency(cleanDiscount)}</span></div>
            <div className="flex justify-between"><span>Tax 12%</span><span>{formatCurrency(tax)}</span></div>
            <div className="flex justify-between text-lg font-bold text-slate-950"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>
          <button
            className="w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!cart.length}
            onClick={checkout}
            type="button"
          >
            Complete checkout
          </button>
        </div>
      </aside>
      <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title="Receipt">
        <Receipt sale={receipt} />
        <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700" onClick={() => window.print()} type="button">
          <Printer className="h-4 w-4" />
          Print receipt
        </button>
      </Modal>
    </div>
  );
};

export default POS;
