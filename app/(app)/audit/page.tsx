import { auditStore, usersStore } from "@/lib/store";
import { requireSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { formatDateTime } from "@/lib/format";

export default async function AuditPage() {
  const session = await requireSession();
  if (!can(session.user.role, "view_audit")) redirect("/dashboard");

  const logs = await auditStore.all();
  const users = await usersStore.all();
  const sorted = [...logs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Audit Log</h1>
        <p className="text-slate-500 mt-1">Immutable record of every action — admin access only</p>
      </header>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">Timestamp</th>
              <th className="text-left px-4 py-3">User</th>
              <th className="text-left px-4 py-3">Action</th>
              <th className="text-left px-4 py-3">Entity</th>
              <th className="text-left px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((log) => {
              const u = users.find((u) => u.id === log.userId);
              return (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{formatDateTime(log.timestamp)}</td>
                  <td className="px-4 py-3">{u?.name || "System"}</td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{log.action}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {log.entityType} #{log.entityId}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{log.ip}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
