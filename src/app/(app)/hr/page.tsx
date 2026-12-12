import Link from "next/link";
import { getDb } from "@/db";
import { requireHr } from "@/lib/auth";
import { topicStats } from "@/lib/services/hr";
import { EMOTIONS, EMOTION_KEYS, type Emotion } from "@/lib/emotions";

const PERIODS = [7, 30, 90] as const;

function EmotionBar({ counts, total }: { counts: Record<Emotion, number>; total: number }) {
  if (!total) return <div className="h-5 rounded-md bg-black/5" />;
  return (
    <div className="flex h-5 gap-[2px] overflow-hidden rounded-md">
      {EMOTION_KEYS.filter((e) => counts[e] > 0).map((e) => (
        <div key={e} title={`${EMOTIONS[e].label}: ${counts[e]} (${Math.round((counts[e] / total) * 100)} %)`}
          style={{ width: `${(counts[e] / total) * 100}%`, background: EMOTIONS[e].color }} className="h-full cursor-help transition hover:brightness-110" />
      ))}
    </div>
  );
}

function dominant(counts: Record<Emotion, number>) {
  const top = EMOTION_KEYS.reduce((a, b) => (counts[b] > counts[a] ? b : a));
  return counts[top] ? EMOTIONS[top] : null;
}

export default async function HrPage({ searchParams }: PageProps<"/hr">) {
  await requireHr();
  const raw = Number((await searchParams).tage);
  const days = (PERIODS as readonly number[]).includes(raw) ? raw : 30;
  const stats = await topicStats(await getDb(), days);
  const active = stats.topics.filter((t) => t.questions > 0);

  return (
    <div>
      <h1 className="text-3xl font-black">HR-Dashboard 📊</h1>
      <p className="mt-1 max-w-3xl text-muted">
        Wo hakt es gerade, und wie geht es den Leuten damit? Du siehst nur Zahlen pro Thema – keine Fragen-Texte, keine Avatare, keine Personen.
      </p>

      <div className="mt-6 flex items-center gap-2">
        <span className="text-sm font-bold text-muted">Zeitraum:</span>
        {PERIODS.map((p) => (
          <Link key={p} href={`/hr?tage=${p}`} className={`chip ${p === days ? "bg-ink text-white" : "bg-white ring-1 ring-black/10"}`}>letzte {p} Tage</Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="card"><p className="text-sm font-bold text-muted">Fragen gesamt</p><p className="text-4xl font-black">{stats.totalQuestions}</p></div>
        <div className="card"><p className="text-sm font-bold text-muted">Häufigstes Thema</p><p className="text-xl font-black">{active[0] ? `${active[0].emoji} ${active[0].name}` : "–"}</p></div>
        <div className="card"><p className="text-sm font-bold text-muted">Häufigstes Gefühl</p><p className="text-xl font-black">{dominant(stats.totals) ? `${dominant(stats.totals)!.emoji} ${dominant(stats.totals)!.label}` : "–"}</p></div>
      </div>

      <section className="card mt-6">
        <h2 className="font-black">Stimmung pro Thema</h2>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Legende">
          {EMOTION_KEYS.map((e) => (
            <li key={e} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: EMOTIONS[e].color }} />{EMOTIONS[e].emoji} {EMOTIONS[e].label}</li>
          ))}
        </ul>
        <div className="mt-5 space-y-5">
          {stats.topics.map((t) => {
            const mood = dominant(t.emotions);
            return (
              <div key={t.topicId}>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold">{t.emoji} {t.name}</span>
                  <span className="text-sm text-muted">
                    {t.questions === 0 ? "keine Fragen" : `${t.questions} ${t.questions === 1 ? "Frage" : "Fragen"} · ${Math.round((t.solved / t.questions) * 100)} % gelöst · Intensität Ø ${t.avgIntensity.toFixed(1)} von 3${mood ? ` · meist ${mood.label}` : ""}`}
                  </span>
                </div>
                <EmotionBar counts={t.emotions} total={t.questions} />
              </div>
            );
          })}
        </div>
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-bold text-brand">Als Tabelle anzeigen</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted"><th className="py-1 pr-3">Thema</th><th className="pr-3">Fragen</th>{EMOTION_KEYS.map((e) => <th key={e} className="pr-3">{EMOTIONS[e].label}</th>)}<th>Ø Intensität</th></tr></thead>
              <tbody>
                {stats.topics.map((t) => (
                  <tr key={t.topicId} className="border-t border-black/5">
                    <td className="py-1 pr-3 font-bold">{t.name}</td><td className="pr-3">{t.questions}</td>
                    {EMOTION_KEYS.map((e) => <td key={e} className="pr-3">{t.emotions[e]}</td>)}
                    <td>{t.questions ? t.avgIntensity.toFixed(1) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <p className="mt-4 text-sm text-muted">
        ⚠️ Kleine Zahlen mit Vorsicht lesen: In einem kleinen Team lassen sich einzelne Fragen leichter zuordnen. Bitte nicht nach Personen forschen – das zerstört das Vertrauen ins Tool.
      </p>
    </div>
  );
}
