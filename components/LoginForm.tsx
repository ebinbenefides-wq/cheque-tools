"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const callbackUrl = sp.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("admin@company.ae");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid credentials. Please try again.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="p-8 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-950 hover:bg-indigo-900 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition"
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>
      {error && (
        <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg">{error}</div>
      )}
      <div className="border-t pt-4 mt-4">
        <p className="text-xs text-slate-500 font-semibold mb-2">DEMO ACCOUNTS</p>
        <div className="text-xs text-slate-600 space-y-1">
          <div>
            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">admin@company.ae</span> / admin123{" "}
            <span className="text-amber-700">(Admin)</span>
          </div>
          <div>
            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">ops@company.ae</span> / ops123{" "}
            <span className="text-blue-700">(Operator)</span>
          </div>
          <div>
            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">viewer@company.ae</span> / view123{" "}
            <span className="text-slate-700">(Viewer)</span>
          </div>
        </div>
      </div>
    </form>
  );
}
