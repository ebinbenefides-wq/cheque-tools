import { can } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { banksStore } from "@/lib/store";
import { redirect } from "next/navigation";

export default async function BanksPage() {
  const session = await requireSession();
  if (!can(session.user.role, "manage_banks")) redirect("/dashboard");

  const banks = await banksStore.all();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Bank Accounts</h1>
        <p className="text-slate-500 mt-1">Company bank accounts and cheque number sequences</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {banks.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-serif font-bold text-lg text-slate-900">{b.bankName}</div>
                <div className="text-xs text-slate-500 mt-0.5">{b.branch}</div>
              </div>
              <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full capitalize">
                {b.status}
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-slate-500">IBAN:</span>{" "}
                <span className="font-mono text-xs">{b.accountNo}</span>
              </div>
              <div>
                <span className="text-slate-500">SWIFT:</span>{" "}
                <span className="font-mono">{b.swift}</span>
              </div>
              <div>
                <span className="text-slate-500">Next cheque:</span>{" "}
                <span className="font-mono font-bold">{b.currentChequeNo}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500 mt-6 italic">
        ⓘ To add a new bank account, POST to /api/banks (admin only). UI for this is part of Phase 2.
      </p>
    </div>
  );
}
