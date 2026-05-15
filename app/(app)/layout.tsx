import Sidebar from "@/components/Sidebar";
import { requireSession } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <div className="min-h-screen flex">
      <Sidebar
        userName={session.user.name || "User"}
        userRole={session.user.role}
      />
      <main className="flex-1 overflow-y-auto min-w-0">
        <div className="p-4 pt-14 md:p-8 md:pt-8">{children}</div>
      </main>
    </div>
  );
}
