import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthCard, { Field } from "../components/AuthCard";
import useAuth from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errors";
import usePageTitle from "../hooks/usePageTitle";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Set when a protected page sent the visitor here (e.g. checkout)
  const requested = location.state?.from;
  const destination = (u) => requested || (u.role === "admin" ? "/admin" : "/");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  usePageTitle("Log in");

  // Already logged in? Skip the form.
  if (user) return <Navigate to={destination(user)} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    try {
      const loggedIn = await login(form.get("email"), form.get("password"));
      navigate(destination(loggedIn), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to check out and track your orders."
      footer={
        <>
          New here?{" "}
          <Link to="/register" state={{ from: requested }} className="font-semibold text-hp hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" id="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <Field label="Password" id="password" type="password" required autoComplete="current-password" placeholder="Your password" />

        {error && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="w-full rounded-full bg-hp py-3 text-sm font-semibold text-white transition hover:bg-hp-dark disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </AuthCard>
  );
}