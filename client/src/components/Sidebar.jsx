import { Coffee, LayoutDashboard, LogOut, ReceiptText, Settings, ShoppingCart } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/menu-items", label: "Menu", icon: Coffee },
  { to: "/pos", label: "Checkout", icon: ShoppingCart },
  { to: "/sales", label: "Sales", icon: ReceiptText },
  { to: "/settings", label: "Settings", icon: Settings }
];

const Sidebar = ({ open, onClose }) => {
  const { logout } = useAuth();

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-900/40 transition-opacity lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <div className="rounded-lg bg-brand p-2 text-crema">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-slate-950">BeanPOS</p>
            <p className="text-xs font-medium text-slate-500">Cafe point of sale</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? "bg-brand text-white shadow-sm" : "text-slate-600 hover:bg-orange-50 hover:text-brand"
                }`
              }
              end={to === "/"}
              key={to}
              onClick={onClose}
              to={to}
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <button
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
            onClick={logout}
            type="button"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
