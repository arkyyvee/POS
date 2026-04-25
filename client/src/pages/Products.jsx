import { Edit, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import { formatCurrency } from "../utils/currency";

const emptyForm = { name: "", sku: "", category: "", price: "", stock: "", lowStockThreshold: 5, description: "" };

const Products = () => {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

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

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm(product);
    setError("");
    setModalOpen(true);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold)
    };
    try {
      if (editing) await api.put(`/products/${editing._id}`, payload);
      else await api.post("/products", payload);
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
    }
  };

  const removeProduct = async (product) => {
    if (!confirm(`Delete ${product.name}?`)) return;
    await api.delete(`/products/${product._id}`);
    loadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Products</h1>
          <p className="text-sm text-slate-500">Manage catalog items, pricing, and stock levels.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-semibold text-white hover:bg-teal-800" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add product
        </button>
      </div>
      <div className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          className="ml-2 w-full outline-none"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, SKU, or category"
          value={query}
        />
      </div>
      {loading ? (
        <Loading label="Loading products" />
      ) : filtered.length ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th className="text-right pr-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr className="border-t border-slate-100" key={product._id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{product.description || "No description"}</p>
                  </td>
                  <td className="font-medium">{product.sku}</td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${product.stock <= product.lowStockThreshold ? "bg-amber-100 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="pr-5 text-right">
                    <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => openEdit(product)} aria-label="Edit product">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" onClick={() => removeProduct(product)} aria-label="Delete product">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No products found" message="Create products or adjust your search term." />
      )}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit product" : "Add product"}>
        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveProduct}>
          {[
            ["name", "Product name", "text"],
            ["sku", "SKU", "text"],
            ["category", "Category", "text"],
            ["price", "Price", "number"],
            ["stock", "Stock quantity", "number"],
            ["lowStockThreshold", "Low-stock threshold", "number"]
          ].map(([key, label, type]) => (
            <label className="block" key={key}>
              <span className="text-sm font-semibold text-slate-700">{label}</span>
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-teal-100"
                min={type === "number" ? "0" : undefined}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                required={key !== "lowStockThreshold"}
                type={type}
                value={form[key] ?? ""}
              />
            </label>
          ))}
          <label className="block sm:col-span-2">
            <span className="text-sm font-semibold text-slate-700">Description</span>
            <textarea
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-teal-100"
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              rows="3"
              value={form.description || ""}
            />
          </label>
          <button className="rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-teal-800 sm:col-span-2" type="submit">
            Save product
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Products;
