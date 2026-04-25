import { ArrowRight, Store } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "admin@pos.local", password: "password123" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-soft">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded-lg bg-brand p-3 text-white">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-950">CornerTill POS</h1>
              <p className="text-sm text-slate-500">Sign in to manage your store</p>
            </div>
          </div>
          {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
          <form className="space-y-4" onSubmit={submit}>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Email</span>
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-teal-100"
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                type="email"
                value={form.email}
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Password</span>
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-teal-100"
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                type="password"
                value={form.password}
              />
            </label>
            <button
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
              type="submit"
            >
              {loading ? "Signing in..." : "Sign in"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            Need an admin account?{" "}
            <Link className="font-semibold text-brand" to="/register">
              Register
            </Link>
          </p>
        </div>
      </section>
      <section className="hidden bg-[linear-gradient(135deg,#0f766e,#17202a)] p-10 text-white lg:flex lg:items-end">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-100">Built for cafes and small retail</p>
          <h2 className="mt-4 text-5xl font-bold leading-tight">Checkout, inventory, and sales reports in one clean workspace.</h2>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {["Fast checkout", "Stock alerts", "Receipts"].map((item) => (
              <div className="rounded-lg bg-white/10 p-4 text-sm font-semibold backdrop-blur" key={item}>
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
