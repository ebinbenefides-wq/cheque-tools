import { usersStore } from "@/lib/store";
import { requireSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";

export default async function UsersPage() {
  const session = await requireSession();
  if (!can(session.user.role, "manage_users")) redirect("/dashboard");

  const users = await usersStore.all();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Users & Roles</h1>
        <p className="text-slate-500 mt-1">Role-based access control</p>
      </header>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Role</th>
              <th className="text-left px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 font-mono text-xs">{u.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      u.role === "admin"
                        ? "bg-amber-100 text-amber-800"
                        : u.role === "operator"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full capitalize">
                    {u.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
