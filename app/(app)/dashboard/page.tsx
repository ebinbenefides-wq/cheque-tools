import Link from "next/link";
import { banksStore, chequesStore } from "@/lib/store";
import { formatAED, formatDate } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { can } from "@/lib/permissions";

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</div>
      <div className="text-3xl font-serif font-bold text-slate-900 mt-1">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{sub}</div>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await requireSession();
  const cheques = await chequesStore.all();
  const banks = await banksStore.all();
  const users = []; // we don't need users here

  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const todayCheques = cheques.filter((ch) => ch.createdAt.startsWith(today));
  const monthCheques = cheques.filter((ch) => ch.createdAt.startsWith(month));
  const monthTotal = monthCheques
    .filter((ch) => ch.status !== "cancelled")
    .reduce((s, ch) => s + ch.amount, 0);
  const cancelledCount = cheques.filter((ch) => ch.status === "cancelled").length;
  const recentCheques = [...cheques].slice(-5).reverse();

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back, {session.user.name?.split(" ")[0]}</p>
      </header>

      <div className="grid grid-cols-2 gap-4 mb-8 lg:grid-cols-4">
        <StatCard label="Today" value={todayCheques.length} sub="cheques created" />
        <StatCard label="This Month" value={monthCheques.length} sub="cheques created" />
        <StatCard label="Month Value" value={formatAED(monthTotal)} sub="total issued" />
        <StatCard label="Cancelled" value={cancelledCount} sub="all time" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-slate-900">Recent Activity</h2>
            <Link href="/cheques" className="text-sm text-indigo-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-2">
            {recentCheques.map((ch) => {
              const bank = banks.find((b) => b.id === ch.bankAccountId);
              return (
                <div
                  key={ch.id}
                  className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-slate-900 text-sm">{ch.payee}</div>
                    <div className="text-xs text-slate-500">
                      {bank?.bankName} • #{ch.chequeNo} • {formatDate(ch.chequeDate)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-900">{formatAED(ch.amount)}</div>
                    <span
                      className={`status-${ch.status} text-xs px-2 py-0.5 rounded-full inline-block mt-0.5 capitalize`}
                    >
                      {ch.status}
                    </span>
                  </div>
                </div>
              );
            })}
            {recentCheques.length === 0 && (
              <div className="text-center text-slate-400 py-8">No cheques yet</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-serif text-lg font-bold text-slate-900 mb-4">Bank Accounts</h2>
          <div className="space-y-3">
            {banks.map((b) => (
              <div key={b.id} className="p-3 border border-slate-200 rounded-lg">
                <div className="font-medium text-slate-900 text-sm">{b.bankName}</div>
                <div className="text-xs text-slate-500 font-mono">****{b.accountNo.slice(-4)}</div>
                <div className="text-xs text-slate-600 mt-1">
                  Next cheque: <span className="font-mono font-medium">{b.currentChequeNo}</span>
                </div>
              </div>
            ))}
          </div>
          {can(session.user.role, "create_cheque") && (
            <Link
              href="/cheques/new"
              className="block text-center w-full mt-4 bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-medium py-2 rounded-lg transition"
            >
              + Create New Cheque
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
