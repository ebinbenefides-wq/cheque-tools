"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Bank, Cheque, Role, User } from "@/lib/types";
import { formatAED, formatDate, formatDateTime } from "@/lib/format";
import { can } from "@/lib/permissions";

interface Props {
  cheques: Cheque[];
  banks: Bank[];
  users: User[];
  currentRole: Role;
}

export default function ChequeHistoryClient({ cheques, banks, users, currentRole }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [bankFilter, setBankFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cancelling, setCancelling] = useState<Cheque | null>(null);
  const [reason, setReason] = useState("");

  const filtered = useMemo(() => {
    return cheques
      .filter((ch) => {
        if (bankFilter !== "all" && String(ch.bankAccountId) !== bankFilter) return false;
        if (statusFilter !== "all" && ch.status !== statusFilter) return false;
        if (query) {
          const q = query.toLowerCase();
          if (
            !ch.payee.toLowerCase().includes(q) &&
            !String(ch.chequeNo).includes(q)
          ) return false;
        }
        return true;
      })
      .slice()
      .reverse();
  }, [cheques, query, bankFilter, statusFilter]);

  function exportCSV() {
    const rows = [
      ["Cheque No.", "Bank", "Payee", "Amount (AED)", "Date", "Status", "Created By", "Created At"],
    ];
    cheques.forEach((ch) => {
      const bank = banks.find((b) => b.id === ch.bankAccountId);
      const u = users.find((u) => u.id === ch.createdBy);
      rows.push([
        String(ch.chequeNo),
        bank?.bankName || "",
        ch.payee,
        String(ch.amount),
        ch.chequeDate,
        ch.status,
        u?.name || "",
        ch.createdAt,
      ]);
    });
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cheques-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function submitCancel() {
    if (!cancelling || !reason.trim()) return;
    const res = await fetch(`/api/cheques/${cancelling.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", reason: reason.trim() }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Failed to cancel cheque");
      return;
    }
    setCancelling(null);
    setReason("");
    router.refresh();
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <button
          onClick={exportCSV}
          className="px-4 py-2 border border-indigo-700 text-indigo-700 rounded-lg hover:bg-indigo-50 text-sm"
        >
          ⬇ Export CSV
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <input
          placeholder="Search by payee or cheque no..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full sm:flex-1 sm:min-w-[200px] border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
        />
        <select
          value={bankFilter}
          onChange={(e) => setBankFilter(e.target.value)}
          className="w-full sm:w-auto border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All Banks</option>
          {banks.map((b) => (
            <option key={b.id} value={b.id}>{b.bankName}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="printed">Printed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">Cheque No.</th>
              <th className="text-left px-4 py-3">Bank</th>
              <th className="text-left px-4 py-3">Payee</th>
              <th className="text-right px-4 py-3">Amount</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Created</th>
              {can(currentRole, "cancel_cheque") && (
                <th className="text-right px-4 py-3">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-400">
                  No cheques match your filters
                </td>
              </tr>
            ) : (
              filtered.map((ch) => {
                const bank = banks.find((b) => b.id === ch.bankAccountId);
                const creator = users.find((u) => u.id === ch.createdBy);
                return (
                  <tr key={ch.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-semibold">{ch.chequeNo}</td>
                    <td className="px-4 py-3">{bank?.bankName}</td>
                    <td className="px-4 py-3">{ch.payee}</td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        ch.status === "cancelled" ? "line-through text-slate-400" : ""
                      }`}
                    >
                      {formatAED(ch.amount)}
                    </td>
                    <td className="px-4 py-3">{formatDate(ch.chequeDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`status-${ch.status} text-xs px-2 py-0.5 rounded-full capitalize`}>
                        {ch.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {creator?.name.split(" ")[0] || "—"}
                      <br />
                      {formatDateTime(ch.createdAt)}
                    </td>
                    {can(currentRole, "cancel_cheque") && (
                      <td className="px-4 py-3 text-right">
                        {ch.status === "printed" && (
                          <button
                            onClick={() => setCancelling(ch)}
                            className="text-red-600 hover:underline text-xs"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
        <div className="px-4 py-3 bg-slate-50 text-xs text-slate-500 border-t border-slate-200">
          Showing {filtered.length} of {cheques.length} cheques
        </div>
      </div>

      {cancelling && (
        <div
          className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setCancelling(null);
              setReason("");
            }
          }}
        >
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-serif font-bold text-slate-900">Cancel Cheque</h3>
            <p className="text-sm text-slate-500 mt-1">
              You are cancelling cheque <span className="font-mono font-bold">#{cancelling.chequeNo}</span>{" "}
              for <span className="font-medium">{cancelling.payee}</span> ({formatAED(cancelling.amount)}).
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for cancellation"
              rows={3}
              className="mt-4 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => {
                  setCancelling(null);
                  setReason("");
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={submitCancel}
                disabled={!reason.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
