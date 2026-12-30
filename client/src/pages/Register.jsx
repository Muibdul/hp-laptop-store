import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthCard, { Field } from "../components/AuthCard";
import useAuth from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errors";
import usePageTitle from "../hooks/usePageTitle";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  usePageTitle("Create account");

  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = form.get("password");

    if (password !== form.get("confirm")) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await register(form.get("name"), form.get("email"), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="It takes less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={{ from }} className="font-semibold text-hp hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full name" id="name" required autoComplete="name" placeholder="Your name" />
        <Field label="Email" id="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <Field label="Password" id="password" type="password" required minLength={6} autoComplete="new-password" placeholder="At least 6 characters" />
        <Field label="Confirm password" id="confirm" type="password" required minLength={6} autoComplete="new-password" placeholder="Repeat your password" />

        {error && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="w-full rounded-full bg-hp py-3 text-sm font-semibold text-white transition hover:bg-hp-dark disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthCard>
  );
}