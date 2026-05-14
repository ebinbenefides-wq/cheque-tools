import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { auditStore, chequesStore } from "@/lib/store";
import { nowISO } from "@/lib/format";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cheque = await chequesStore.byId(parseInt(params.id));
  if (!cheque) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(cheque);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "cancel_cheque")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { action, reason } = body;

  if (action !== "cancel") {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
  if (!reason || typeof reason !== "string") {
    return NextResponse.json({ error: "Reason required" }, { status: 400 });
  }

  const id = parseInt(params.id);
  const updated = await chequesStore.update(id, {
    status: "cancelled",
    cancelledReason: reason,
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
  await auditStore.append({
    userId: parseInt(session.user.id),
    action: "CHEQUE_CANCELLED",
    entityType: "cheque",
    entityId: id,
    timestamp: nowISO(),
    ip,
  });

  return NextResponse.json(updated);
}
