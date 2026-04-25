import { ShieldCheck, Store, Tags } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Settings</h1>
        <p className="text-sm text-slate-500">Cafe profile and account preferences for BeanPOS.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <Store className="mb-4 h-6 w-6 text-brand" />
          <h2 className="font-bold text-slate-950">Cafe profile</h2>
          <p className="mt-2 text-sm text-slate-500">BeanPOS Cafe</p>
          <p className="text-sm text-slate-500">Default tax rate: 12%</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <ShieldCheck className="mb-4 h-6 w-6 text-brand" />
          <h2 className="font-bold text-slate-950">Logged in admin</h2>
          <p className="mt-2 text-sm text-slate-500">{user?.name}</p>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <Tags className="mb-4 h-6 w-6 text-brand" />
          <h2 className="font-bold text-slate-950">Cafe options</h2>
          <p className="mt-2 text-sm text-slate-500">Cash, GCash, Card, dine-in, and takeout are enabled.</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
