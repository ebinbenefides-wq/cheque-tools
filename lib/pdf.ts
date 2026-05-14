"use client";

import { jsPDF } from "jspdf";
import type { Bank, Cheque, ChequeTemplate } from "@/lib/types";
import { splitWords } from "@/lib/amount-words";

/**
 * Generates a cheque-sized PDF (UAE: 178 × 80 mm) with text positioned at the
 * template's millimetre coordinates. Designed to print on top of a pre-printed
 * cheque leaf — only the variable data is drawn.
 */
export function downloadChequePDF(cheque: Cheque, bank: Bank, template: ChequeTemplate) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [template.paperW, template.paperH],
  });

  doc.setFont("courier", "normal");

  // --- Date digits in DDMMYYYY boxes ---
  const d = new Date(cheque.chequeDate);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = String(d.getFullYear());
  const dateDigits = [
    dd[0], dd[1], mm[0], mm[1],
    yyyy[0], yyyy[1], yyyy[2], yyyy[3],
  ];
  const dateKeys: Array<keyof ChequeTemplate["fieldPositions"]> = [
    "date_d1", "date_d2", "date_m1", "date_m2",
    "date_y1", "date_y2", "date_y3", "date_y4",
  ];

  doc.setFontSize(11);
  dateDigits.forEach((digit, i) => {
    const pos = template.fieldPositions[dateKeys[i]];
    if (pos) doc.text(digit, pos.x, pos.y);
  });

  // --- Payee ---
  doc.setFontSize(12);
  doc.text(cheque.payee, template.fieldPositions.payee.x, template.fieldPositions.payee.y);

  // --- Amount in words (two lines) ---
  doc.setFontSize(10);
  const [l1, l2] = splitWords(cheque.amountInWords);
  doc.text(l1, template.fieldPositions.amount_words_l1.x, template.fieldPositions.amount_words_l1.y);
  if (l2) {
    doc.text(l2, template.fieldPositions.amount_words_l2.x, template.fieldPositions.amount_words_l2.y);
  }

  // --- Amount in figures ---
  doc.setFontSize(12);
  doc.text(
    Number(cheque.amount).toLocaleString("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    template.fieldPositions.amount_fig.x,
    template.fieldPositions.amount_fig.y
  );

  const filename = `cheque-${bank.bankName.replace(/\s+/g, "")}-${cheque.chequeNo}.pdf`;
  doc.save(filename);
}
