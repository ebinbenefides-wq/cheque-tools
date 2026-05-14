"use client";

import type { Bank } from "@/lib/types";
import { amountToWords, splitWords } from "@/lib/amount-words";

export interface ChequePreviewData {
  bank: Bank;
  chequeNo?: number;
  payee?: string;
  amount?: number;
  chequeDate?: string;
}

export default function ChequePreview({ data }: { data: ChequePreviewData }) {
  const { bank, chequeNo, payee, amount, chequeDate } = data;

  const date = chequeDate ? new Date(chequeDate) : null;
  const dateDigits: string[] = date
    ? [
        ...String(date.getDate()).padStart(2, "0").split(""),
        ...String(date.getMonth() + 1).padStart(2, "0").split(""),
        ...String(date.getFullYear()).split(""),
      ]
    : Array(8).fill("");

  const words = amount && amount > 0 ? amountToWords(amount) : "";
  const [line1, line2] = splitWords(words);

  const formattedAmount =
    amount && amount > 0
      ? Number(amount).toLocaleString("en-AE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "";

  return (
    <div className="cheque-preview cheque-bg-pattern relative">
      {/* Bank header */}
      <div className="absolute top-3 left-4 text-xs text-slate-500">
        <div className="font-bold text-sm text-slate-700">{bank.bankName}</div>
        <div>
          {bank.branch} • SWIFT: {bank.swift}
        </div>
      </div>

      {/* Date boxes */}
      <div className="absolute top-3 right-4 flex gap-0.5">
        {Array(8)
          .fill(0)
          .map((_, i) => (
            <div
              key={i}
              className="w-6 h-7 border border-slate-400 flex items-center justify-center text-sm font-bold bg-white"
            >
              {dateDigits[i] || ""}
            </div>
          ))}
      </div>
      <div className="absolute top-11 right-4 flex gap-0.5 text-[8px] text-slate-400">
        {["D", "D", "M", "M", "Y", "Y", "Y", "Y"].map((lbl, i) => (
          <div key={i} className="w-6 text-center">
            {lbl}
          </div>
        ))}
      </div>

      {/* Payee */}
      <div className="absolute top-20 left-4 right-4">
        <div className="flex items-baseline gap-2">
          <span className="text-xs text-slate-500">Pay</span>
          <div className="flex-1 border-b border-dotted border-slate-400 pb-0.5 font-bold text-slate-900 text-base min-h-[1.2rem]">
            {payee || ""}
          </div>
        </div>
      </div>

      {/* Amount in words */}
      <div className="absolute top-32 left-4 right-32">
        <div className="border-b border-dotted border-slate-400 pb-0.5 text-sm text-slate-900 min-h-[1.2rem]">
          {line1}
        </div>
        <div className="border-b border-dotted border-slate-400 pb-0.5 text-sm text-slate-900 min-h-[1.2rem] mt-2">
          {line2}
        </div>
      </div>

      {/* Amount in figures */}
      <div className="absolute top-44 right-4 border border-slate-400 rounded px-3 py-1 bg-white min-w-[110px]">
        <span className="text-xs text-slate-500 mr-1">AED</span>
        <span className="font-bold text-slate-900">{formattedAmount}</span>
      </div>

      {/* IBAN */}
      <div className="absolute bottom-12 left-4 text-[10px] text-slate-500">
        IBAN: {bank.accountNo}
      </div>
      <div className="absolute bottom-12 right-4 text-[10px] text-slate-500 text-right">
        Authorised Signatory
        <br />
        <span className="border-t border-slate-300 inline-block w-32 mt-1 pt-1">Company Name</span>
      </div>

      {/* MICR */}
      <div className="micr-line">
        ⑈{chequeNo || "000000"}⑈ {bank.swift} {bank.accountNo.slice(-8)}⑈ 14
      </div>
    </div>
  );
}
