import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-2 text-slate-600">We couldn't find that page.</p>
      <Link to="/" className="mt-6 inline-block text-blue-600 hover:underline">
        Back to home
      </Link>
    </div>
  );
}