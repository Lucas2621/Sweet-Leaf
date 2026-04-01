import React from "react";

export default function Layout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <header className="mb-6 rounded-2xl border bg-white p-5 shadow-sm">
          <h1 className="text-3xl font-bold">{title || "weet Leaf 🌿"}</h1>
          {subtitle ? (
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          ) : null}
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
}