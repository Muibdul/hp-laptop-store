import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { motion } from "motion/react";
import useCart from "../hooks/useCart";
const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-hp text-white" : "text-slate-200 hover:bg-white/10"
  }`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { count, openCart } = useCart();
  const firstName = user?.name?.split(" ")[0];

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="text-xl font-bold text-white">
          HP<span className="text-hp"> Laptop Store</span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/products" className={linkClass}>Laptops</NavLink>
        </nav>

        <div className="flex items-center gap-2">
        {/* Cart */}
        <button
          onClick={openCart}
          className="relative p-2 text-slate-200 hover:text-white"
          aria-label={`Open cart, ${count} items`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 1.8 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-hp px-1 text-[11px] font-bold text-white"
            >
              {count}
            </motion.span>
          )}
        </button>

          {/* Desktop auth */}
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="rounded-full border border-hp/60 px-4 py-2 text-sm font-semibold text-hp transition hover:bg-hp/10"
                >
                  Admin panel
                </Link>
              ) : (
                <Link to="/orders" className="text-sm font-medium text-slate-200 hover:text-white">My orders</Link>
              )}
                <span className="text-sm text-slate-200">Hi, {firstName}</span>
                <button
                  onClick={logout}
                  className="rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-200 hover:text-white">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-hp px-4 py-2 text-sm font-medium text-white transition hover:bg-hp-dark"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="p-2 text-slate-200 md:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="space-y-1 border-t border-white/10 px-4 py-3 md:hidden" onClick={close}>
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/products" className={linkClass}>Laptops</NavLink>
          {user ? (
            <>
            {isAdmin ? (
              <NavLink to="/admin" className={linkClass}>Admin panel</NavLink>
            ) : (
              <NavLink to="/orders" className={linkClass}>My orders</NavLink>
            )}
              <p className="px-3 py-2 text-sm text-slate-400">Signed in as {user.name}</p>
              <button
                onClick={logout}
                className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <NavLink to="/register" className={linkClass}>Sign up</NavLink>
            </>
          )}
        </nav>
      )}
    </header>
  );
}