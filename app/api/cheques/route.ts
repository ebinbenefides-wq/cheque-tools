import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { auditStore, banksStore, chequesStore } from "@/lib/store";
import { amountToWords } from "@/lib/amount-words";
import { nowISO } from "@/lib/format";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "view_history")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cheques = await chequesStore.all();
  return NextResponse.json(cheques);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "create_cheque")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { bankAccountId, payee, amount, chequeDate, narration } = body;

  if (!bankAccountId || !payee || !amount || amount <= 0 || !chequeDate) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
  }

  const bank = await banksStore.byId(bankAccountId);
  if (!bank) return NextResponse.json({ error: "Bank not found" }, { status: 404 });

  const userId = parseInt(session.user.id);
  const chequeNo = bank.currentChequeNo;

  const cheque = await chequesStore.create({
    chequeNo,
    bankAccountId,
    payee,
    amount,
    amountInWords: amountToWords(amount),
    chequeDate,
    narration: narration || "",
    status: "printed", // for the demo we treat submit as auto-printed
    createdBy: userId,
    createdAt: nowISO(),
    printedBy: userId,
    printedAt: nowISO(),
  });

  await banksStore.incrementChequeNumber(bankAccountId);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
  await auditStore.append({
    userId, action: "CHEQUE_CREATED", entityType: "cheque", entityId: cheque.id,
    timestamp: nowISO(), ip,
  });
  await auditStore.append({
    userId, action: "CHEQUE_PRINTED", entityType: "cheque", entityId: cheque.id,
    timestamp: nowISO(), ip,
  });

  return NextResponse.json(cheque, { status: 201 });
}
