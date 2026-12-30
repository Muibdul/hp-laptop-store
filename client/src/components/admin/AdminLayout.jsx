import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import useAuth from "../../hooks/useAuth";
import usePageTitle from "../../hooks/usePageTitle"

const NAV = [
  { to: "/admin", label: "Dashboard", icon: "📊", end: true },
  { to: "/admin/products", label: "Products", icon: "💻" },
  { to: "/admin/orders", label: "Orders", icon: "📦" },
];
const sideLink = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive ? "bg-hp text-white" : "text-slate-300 hover:bg-white/10"
  }`;

const tabLink = ({ isActive }) =>
  `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
    isActive ? "bg-hp text-white" : "bg-white/10 text-slate-200"
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const title =
    NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))?.label ?? "Admin";
    usePageTitle(`${title} (Admin)`);
  const signOut = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-ink p-4 text-white lg:flex">
        <Link to="/admin" className="px-2 py-3 text-lg font-bold">
          HP<span className="text-hp"> Admin</span>
        </Link>

        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={sideLink}>
              <span aria-hidden="true">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 pt-4 text-sm">
          <p className="truncate px-3 text-slate-400">{user?.name}</p>
          <Link to="/" className="mt-2 block rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10">
            ↗ View store
          </Link>
          <button
            onClick={signOut}
            className="block w-full rounded-lg px-3 py-2 text-left text-slate-300 hover:bg-white/10"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 bg-ink text-white lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link to="/admin" className="font-bold">
            HP<span className="text-hp"> Admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/" className="text-slate-300 hover:text-white">Store</Link>
            <button onClick={signOut} className="text-slate-300 hover:text-white">Logout</button>
          </div>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-3">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={tabLink}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Content */}
      <main className="lg:pl-60">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-6"
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  );
}