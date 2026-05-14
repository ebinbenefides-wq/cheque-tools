import { banksStore, templatesStore } from "@/lib/store";
import { requireSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";
import NewChequeForm from "@/components/NewChequeForm";

export default async function NewChequePage() {
  const session = await requireSession();
  if (!can(session.user.role, "create_cheque")) redirect("/dashboard");

  const banks = await banksStore.all();
  const templates = await templatesStore.all();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">New Cheque</h1>
        <p className="text-slate-500 mt-1">Fill in details below, preview before printing</p>
      </header>

      <NewChequeForm banks={banks} templates={templates} />
    </div>
  );
}
