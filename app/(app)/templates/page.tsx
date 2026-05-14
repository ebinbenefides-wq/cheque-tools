import { banksStore, templatesStore } from "@/lib/store";
import { requireSession } from "@/lib/session";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";

export default async function TemplatesPage() {
  const session = await requireSession();
  if (!can(session.user.role, "manage_banks")) redirect("/dashboard");

  const templates = await templatesStore.all();
  const banks = await banksStore.all();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-slate-900">Cheque Templates</h1>
        <p className="text-slate-500 mt-1">Field positions for each bank template (millimetres from top-left)</p>
      </header>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm">
        <strong className="text-amber-900">ⓘ Production note:</strong>{" "}
        <span className="text-amber-800">
          In the live version, this screen has a visual drag-and-drop designer where Admins upload a
          scanned cheque image and position field markers visually. The output is saved as JSON like
          the data shown below.
        </span>
      </div>

      <div className="space-y-4">
        {templates.map((t) => {
          const bank = banks.find((b) => b.id === t.bankAccountId);
          return (
            <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="mb-3">
                <div className="font-serif font-bold text-lg text-slate-900">{t.name}</div>
                <div className="text-xs text-slate-500">
                  {bank?.bankName} • Paper size: {t.paperW} × {t.paperH} mm
                </div>
              </div>
              <details>
                <summary className="cursor-pointer text-sm text-indigo-600 hover:underline">
                  View field positions JSON
                </summary>
                <pre className="mt-3 bg-slate-900 text-emerald-200 text-xs p-4 rounded-lg overflow-x-auto">
                  {JSON.stringify(t.fieldPositions, null, 2)}
                </pre>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}
