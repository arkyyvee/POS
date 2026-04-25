import { Camera, Edit, ImageOff, Plus, Search, Trash2, Upload } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";
import Modal from "../components/Modal";
import { formatCurrency } from "../utils/currency";

const categories = ["Coffee", "Non-Coffee", "Pastries", "Meals", "Add-ons"];
const emptyForm = {
  name: "",
  sku: "",
  category: "Coffee",
  price: "",
  stock: "",
  lowStockThreshold: 5,
  status: "Available",
  description: "",
  imageUrl: ""
};

const MenuItems = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const loadMenuItems = () => {
    setLoading(true);
    api
      .get("/menu-items")
      .then(({ data }) => setMenuItems(data))
      .catch((err) => {
        setError(err.response?.data?.message || "Could not load menu items");
      })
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

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm(item);
    setError("");
    setModalOpen(true);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, imageUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const saveMenuItem = async (event) => {
    event.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold)
    };

    try {
      if (editing) await api.put(`/menu-items/${editing._id}`, payload);
      else await api.post("/menu-items", payload);
      setModalOpen(false);
      loadMenuItems();
    } catch (err) {
      const message = err.response?.status === 401
        ? "Your login session is missing or expired. Please log out, sign in again, then save the item."
        : err.response?.data?.message || "Could not save menu item";
      setError(message);
    }
  };

  const removeMenuItem = async (item) => {
    if (!confirm(`Delete ${item.name}?`)) return;
    await api.delete(`/menu-items/${item._id}`);
    loadMenuItems();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Cafe Menu</h1>
          <p className="text-sm text-slate-500">Manage drinks, pastries, meals, add-ons, photos, and availability.</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 font-semibold text-white hover:bg-[#663224]"
          onClick={openCreate}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Add item
        </button>
      </div>

      <div className="grid gap-3 rounded-lg border border-orange-100 bg-white p-3 shadow-sm md:grid-cols-[1fr_220px]">
        <div className="flex items-center rounded-lg border border-orange-100 bg-latte px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            className="ml-2 w-full bg-transparent outline-none"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search menu item, SKU, or category"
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
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article className="overflow-hidden rounded-lg border border-orange-100 bg-white shadow-sm" key={item._id}>
              <div className="relative h-40 bg-orange-50">
                {item.imageUrl ? (
                  <img className="h-full w-full object-cover" src={item.imageUrl} alt={item.name} />
                ) : (
                  <div className="flex h-full items-center justify-center text-brand">
                    <Camera className="h-10 w-10" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand">
                  {item.category}
                </span>
              </div>
              <div className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-slate-950">{item.name}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{item.description || "No description yet."}</p>
                  </div>
                  <p className="text-lg font-bold text-brand">{formatCurrency(item.price)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className={item.status === "Available" ? "rounded-full bg-emerald-50 px-3 py-1 text-emerald-700" : "rounded-full bg-rose-50 px-3 py-1 text-rose-700"}>
                    {item.status}
                  </span>
                  <span className={item.stock <= item.lowStockThreshold ? "rounded-full bg-amber-100 px-3 py-1 text-amber-700" : "rounded-full bg-slate-100 px-3 py-1 text-slate-600"}>
                    Stock {item.stock}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{item.sku}</span>
                </div>
                <div className="flex justify-end gap-2 border-t border-orange-50 pt-3">
                  <button className="rounded-lg p-2 text-slate-500 hover:bg-orange-50 hover:text-brand" onClick={() => openEdit(item)} type="button" aria-label="Edit item">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" onClick={() => removeMenuItem(item)} type="button" aria-label="Delete item">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No menu items found" message="Add cafe menu items or adjust your filters." />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit menu item" : "Add menu item"}>
        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        <form className="grid gap-5 lg:grid-cols-[220px_1fr]" onSubmit={saveMenuItem}>
          <div className="space-y-3">
            <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg border border-dashed border-orange-200 bg-latte">
              {form.imageUrl ? (
                <img className="h-full w-full object-cover" src={form.imageUrl} alt="Preview" />
              ) : (
                <div className="text-center text-sm text-slate-500">
                  <Camera className="mx-auto mb-2 h-8 w-8 text-brand" />
                  Image preview
                </div>
              )}
            </div>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-orange-100 bg-white px-4 py-2.5 text-sm font-semibold text-brand hover:bg-orange-50">
              <Upload className="h-4 w-4" />
              Upload picture
              <input className="hidden" accept="image/*" onChange={handleImageUpload} type="file" />
            </label>
            <button
              className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              onClick={() => setForm({ ...form, imageUrl: "" })}
              type="button"
            >
              <ImageOff className="h-4 w-4" />
              Remove image
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["name", "Item name", "text"],
              ["sku", "SKU", "text"],
              ["price", "Price", "number"],
              ["stock", "Stock quantity", "number"],
              ["lowStockThreshold", "Low-stock threshold", "number"]
            ].map(([key, label, type]) => (
              <label className="block" key={key}>
                <span className="text-sm font-semibold text-slate-700">{label}</span>
                <input
                  className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-orange-100"
                  min={type === "number" ? "0" : undefined}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  required={key !== "lowStockThreshold"}
                  type={type}
                  value={form[key] ?? ""}
                />
              </label>
            ))}
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Category</span>
              <select
                className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-orange-100"
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                value={form.category}
              >
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Status</span>
              <select
                className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-orange-100"
                onChange={(event) => setForm({ ...form, status: event.target.value })}
                value={form.status}
              >
                <option>Available</option>
                <option>Unavailable</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-semibold text-slate-700">Image URL</span>
              <input
                className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-orange-100"
                onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                placeholder="Paste an image URL or upload a file"
                value={form.imageUrl || ""}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-semibold text-slate-700">Description</span>
              <textarea
                className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-orange-100"
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                rows="3"
                value={form.description || ""}
              />
            </label>
            <button className="rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-[#663224] sm:col-span-2" type="submit">
              Save menu item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MenuItems;
