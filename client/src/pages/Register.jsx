import { Coffee } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-latte p-6">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-soft">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-lg bg-brand p-3 text-crema">
            <Coffee className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Create account</h1>
            <p className="text-sm text-slate-500">Start your BeanPOS cafe workspace</p>
          </div>
        </div>
        {error && <div className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</div>}
        <form className="space-y-4" onSubmit={submit}>
          {[
            ["name", "Name", "text"],
            ["email", "Email", "email"],
            ["password", "Password", "password"]
          ].map(([key, label, type]) => (
            <label className="block" key={key}>
              <span className="text-sm font-semibold text-slate-700">{label}</span>
              <input
                className="mt-1 w-full rounded-lg border border-orange-100 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-orange-100"
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                type={type}
                value={form[key]}
              />
            </label>
          ))}
          <button
            className="w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-[#663224] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
            type="submit"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link className="font-semibold text-brand" to="/login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
