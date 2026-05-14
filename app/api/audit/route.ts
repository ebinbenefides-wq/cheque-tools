import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { auditStore } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "view_audit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const logs = await auditStore.all();
  return NextResponse.json(logs);
}
