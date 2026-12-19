export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-12">
      <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-center space-y-1">
        <p>© {new Date().getFullYear()} HP Laptop Store. All rights reserved.</p>
        <p className="text-xs text-slate-500">
          Demo project for portfolio purposes. Not affiliated with HP Inc.
        </p>
      </div>
    </footer>
  );
}