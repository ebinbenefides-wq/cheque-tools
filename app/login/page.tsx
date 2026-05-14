import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-indigo-950 text-white p-8 text-center">
          <div className="inline-block bg-amber-400 text-indigo-950 font-bold px-3 py-1 text-xs tracking-widest rounded mb-4">
            DEMO
          </div>
          <h1 className="text-3xl font-serif font-bold">Cheque Printing Tool</h1>
          <p className="text-slate-300 text-sm mt-2">Secure multi-bank cheque management</p>
        </div>
        <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
