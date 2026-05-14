import { banksStore, chequesStore, usersStore } from "@/lib/store";
import { requireSession } from "@/lib/session";
import ChequeHistoryClient from "@/components/ChequeHistoryClient";

export default async function HistoryPage() {
  const session = await requireSession();
  const cheques = await chequesStore.all();
  const banks = await banksStore.all();
  const users = await usersStore.all();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Cheque History</h1>
        <p className="text-slate-500 mt-1">Searchable register of all cheques</p>
      </header>

      <ChequeHistoryClient
        cheques={cheques}
        banks={banks}
        users={users}
        currentRole={session.user.role}
      />
    </div>
  );
}
