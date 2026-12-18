import Link from "next/link";
import { getDb } from "@/db";
import { requireOperator } from "@/lib/auth";
import { hasSampleContent, listAccounts, listOpenReports } from "@/lib/services/admin";
import { listTopics } from "@/lib/services/topics";
import { AddTopicForm, InviteForm, RenameTopicForm, ResetLinkForm } from "@/components/AdminForms";
import { deleteAccountAction, resolveReportAction, sampleContentAction, setHrAction } from "@/app/actions";

export default async function AdminPage() {
  const me = await requireOperator();
  const db = await getDb();
  const [accounts, topics, reports, samples] = await Promise.all([listAccounts(db), listTopics(db), listOpenReports(db), hasSampleContent(db)]);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-5xl font-extrabold">Betrieb</h1>
        <p className="mt-2 text-muted">Nur für Betreiber:innen. E-Mail-Adressen stehen hier bewusst ohne Avatar und Fantasienamen.</p>
      </div>

      <section className="card">
        <h2 className="mb-1 text-2xl font-bold">Kolleg:innen einladen</h2>
        <p className="mb-4 text-sm text-muted">Erstelle pro Person einen Link und schick ihn per Mail oder Chat.</p>
        <InviteForm />
      </section>

      <section className="card">
        <h2 className="mb-3 text-2xl font-bold">Meldungen {reports.length > 0 && <span className="chip bg-cherry text-white">{reports.length}</span>}</h2>
        {reports.length === 0 && <p className="text-muted">Keine offenen Meldungen.</p>}
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="rounded-2xl bg-cherry/8 p-4">
              <p className="text-sm font-semibold">Grund: {r.reason}</p>
              <p className="mt-1 text-sm text-muted">{r.answerId ? "Antwort" : "Frage"} zu „{r.questionTitle}“</p>
              <blockquote className="mt-2 rounded-xl bg-white p-3 text-sm whitespace-pre-wrap">{r.content}</blockquote>
              <div className="mt-3 flex gap-2">
                <form action={resolveReportAction}><input type="hidden" name="reportId" value={r.id} /><input type="hidden" name="hide" value="1" /><button className="btn-coral py-1.5 text-sm">Inhalt ausblenden</button></form>
                <form action={resolveReportAction}><input type="hidden" name="reportId" value={r.id} /><input type="hidden" name="hide" value="0" /><button className="btn-soft py-1.5 text-sm">Ist okay – schließen</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 text-2xl font-bold">Konten ({accounts.length})</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted"><th className="py-1">E-Mail</th><th>Rollen</th><th>Aktionen</th></tr></thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id} className="border-t border-black/5 align-top">
                <td className="py-2 pr-3 font-medium">{a.email}</td>
                <td className="py-2 pr-3">{a.isOperator && <span className="chip mr-1 bg-ink text-white">Betrieb</span>}{a.isHr && <span className="chip bg-butter">HR</span>}</td>
                <td className="flex flex-wrap items-center gap-3 py-2">
                  <form action={setHrAction}>
                    <input type="hidden" name="userId" value={a.id} /><input type="hidden" name="hr" value={a.isHr ? "0" : "1"} />
                    <button className="text-xs font-semibold text-cobalt hover:underline">{a.isHr ? "HR entziehen" : "HR geben"}</button>
                  </form>
                  <div><ResetLinkForm userId={a.id} /></div>
                  {a.id !== me.id && (
                    <form action={deleteAccountAction}>
                      <input type="hidden" name="userId" value={a.id} />
                      <button className="text-xs font-semibold text-cherry hover:underline" title="Löscht das Konto mit allen Fragen und Antworten">Löschen</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card space-y-4">
        <h2 className="text-2xl font-bold">Themen</h2>
        <div className="space-y-2">{topics.map((t) => <RenameTopicForm key={t.id} id={t.id} name={t.name} icon={t.icon} />)}</div>
        <AddTopicForm />
      </section>

      <section className="card">
        <div className="mb-1 flex items-center gap-3">
          <h2 className="text-2xl font-bold">Demo-Inhalte</h2>
          <span className={`chip ${samples ? "bg-mint" : "bg-sand-dark"}`}>{samples ? "an" : "aus"}</span>
        </div>
        <p className="mb-4 max-w-2xl text-sm text-muted">
          Ausgedachte Fragen und Chats von Beispiel-Vögeln. Wer auf eine offene Beispielfrage antwortet, bekommt vorgeschriebene
          Antworten zurück – wie im echten Betrieb. Sie zählen nie im HR-Dashboard. Vor dem Pilot ausschalten:
          Das löscht alle Beispielfragen samt Chats, echte Inhalte bleiben. Aus und wieder an setzt die Demo zurück.
        </p>
        <form action={sampleContentAction}>
          <input type="hidden" name="mode" value={samples ? "remove" : "load"} />
          <button className={samples ? "btn-coral" : "btn-primary"}>{samples ? "Demo-Inhalte ausschalten" : "Demo-Inhalte einschalten"}</button>
          {samples && <Link href="/board" className="ml-4 text-sm font-semibold text-cobalt underline">Im Board ansehen</Link>}
        </form>
      </section>
    </div>
  );
}
