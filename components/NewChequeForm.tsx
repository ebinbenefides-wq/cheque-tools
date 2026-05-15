"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Bank, Cheque, ChequeTemplate } from "@/lib/types";
import { amountToWords } from "@/lib/amount-words";
import { formatAED, formatDate } from "@/lib/format";
import ChequePreview from "@/components/ChequePreview";
import { downloadChequePDF } from "@/lib/pdf";

interface Props {
  banks: Bank[];
  templates: ChequeTemplate[];
}

export default function NewChequeForm({ banks, templates }: Props) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);

  const [bankId, setBankId] = useState(banks[0]?.id ?? 0);
  const [payee, setPayee] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [narration, setNarration] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewCheque, setPreviewCheque] = useState<Cheque | null>(null);

  const bank = banks.find((b) => b.id === bankId)!;
  const template = templates.find((t) => t.bankAccountId === bankId)!;
  const amountNum = parseFloat(amount) || 0;

  const previewData = useMemo(
    () => ({
      bank,
      chequeNo: bank.currentChequeNo,
      payee,
      amount: amountNum,
      chequeDate: date,
    }),
    [bank, payee, amountNum, date]
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!payee.trim() || amountNum <= 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/cheques", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankAccountId: bankId,
          payee: payee.trim(),
          amount: amountNum,
          chequeDate: date,
          narration: narration.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Failed to create cheque");
        return;
      }

      const created: Cheque = await res.json();
      setPreviewCheque(created);
    } finally {
      setSubmitting(false);
    }
  }

  function handlePrint() {
    if (!previewCheque) return;
    downloadChequePDF(previewCheque, bank, template);
    // Reset and go to history
    router.push("/cheques");
    router.refresh();
  }

  function handleEdit() {
    setPreviewCheque(null);
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-serif text-lg font-bold text-slate-900 mb-4">Cheque Details</h2>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bank Account *</label>
              <select
                value={bankId}
                onChange={(e) => setBankId(parseInt(e.target.value))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {banks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bankName} — ****{b.accountNo.slice(-4)} (next: {b.currentChequeNo})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Payee Name *</label>
              <input
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                maxLength={60}
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="e.g. Al Futtaim Trading LLC"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount (AED) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cheque Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Amount in Words</label>
              <div className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 text-sm text-slate-600 min-h-[2.5rem]">
                {amountNum > 0 ? (
                  <span className="text-slate-900">{amountToWords(amountNum)}</span>
                ) : (
                  <span className="italic">— enter amount to auto-generate —</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Narration / Purpose</label>
              <textarea
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                rows={2}
                maxLength={100}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="e.g. Vendor payment April invoice"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPayee("");
                  setAmount("");
                  setNarration("");
                  setDate(today);
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-indigo-950 hover:bg-indigo-900 disabled:opacity-60 text-white font-medium py-2 rounded-lg transition"
              >
                {submitting ? "Saving..." : "Preview & Print →"}
              </button>
            </div>
          </form>
        </div>

        {/* Live preview */}
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mb-4">Live Preview</h2>
          <div className="overflow-x-auto">
            <ChequePreview data={previewData} />
          </div>
          <p className="text-xs text-slate-500 mt-3 italic">
            ⓘ Preview shown at ~2× scale. Actual print size: 178 × 80 mm on pre-printed UAE cheque leaf.
          </p>
        </div>
      </div>

      {/* Confirm modal */}
      {previewCheque && (
        <div
          className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleEdit();
          }}
        >
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-serif font-bold text-slate-900">Confirm & Print</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Verify alignment, then print onto the bank&apos;s cheque leaf
                </p>
              </div>
              <button
                onClick={handleEdit}
                className="text-slate-400 hover:text-slate-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-slate-50 flex justify-center overflow-x-auto">
              <ChequePreview
                data={{
                  bank,
                  chequeNo: previewCheque.chequeNo,
                  payee: previewCheque.payee,
                  amount: previewCheque.amount,
                  chequeDate: previewCheque.chequeDate,
                }}
              />
            </div>

            <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm border-b border-slate-200">
              <div>
                <span className="text-slate-500">Cheque No.</span>
                <div className="font-mono font-bold">{previewCheque.chequeNo}</div>
              </div>
              <div>
                <span className="text-slate-500">Bank</span>
                <div className="font-medium">{bank.bankName}</div>
              </div>
              <div>
                <span className="text-slate-500">Date</span>
                <div>{formatDate(previewCheque.chequeDate)}</div>
              </div>
              <div>
                <span className="text-slate-500">Amount</span>
                <div className="font-bold">{formatAED(previewCheque.amount)}</div>
              </div>
            </div>

            <div className="p-4 sm:p-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button
                onClick={handleEdit}
                className="w-full sm:w-auto px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handlePrint}
                className="w-full sm:w-auto px-6 py-2 bg-indigo-950 hover:bg-indigo-900 text-white font-medium rounded-lg"
              >
                🖨 Print & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
