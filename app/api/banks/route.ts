import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { auditStore, banksStore } from "@/lib/store";
import { nowISO } from "@/lib/format";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const banks = await banksStore.all();
  return NextResponse.json(banks);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "manage_banks")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { bankName, accountNo, swift, branch, currentChequeNo } = await req.json();
  if (!bankName || !accountNo || !swift || !branch) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const bank = await banksStore.create({
    bankName,
    accountNo,
    swift,
    branch,
    currentChequeNo: currentChequeNo || 100001,
    status: "active",
  });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
  await auditStore.append({
    userId: parseInt(session.user.id),
    action: "BANK_CREATED",
    entityType: "bank",
    entityId: bank.id,
    timestamp: nowISO(),
    ip,
  });

  return NextResponse.json(bank, { status: 201 });
}
