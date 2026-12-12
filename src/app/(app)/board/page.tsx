import Link from "next/link";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listBoard } from "@/lib/services/questions";
import { getHelperTopicIds, listTopics } from "@/lib/services/topics";
import { QuestionCard } from "@/components/QuestionCard";

export default async function BoardPage({ searchParams }: PageProps<"/board">) {
  const user = await requireUser();
  const sp = await searchParams;
  const db = await getDb();
  const topicId = Number(sp.thema) || undefined;
  const onlyOpen = sp.offen === "1";
  const [topics, questions, myTopics] = await Promise.all([listTopics(db), listBoard(db, { topicId, onlyOpen }), getHelperTopicIds(db, user.id)]);
  const href = (t?: number, open = onlyOpen) => `/board?${new URLSearchParams({ ...(t ? { thema: String(t) } : {}), ...(open ? { offen: "1" } : {}) })}`;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Fragen-Board 📌</h1>
          <p className="mt-1 text-muted">Hier kann jede:r helfen. Jede Antwort zählt – und bringt dir Punkte.</p>
        </div>
        <Link href="/fragen/neu" className="btn-primary">✍️ Frage stellen</Link>
      </div>

      {myTopics.length === 0 && (
        <p className="mt-5 rounded-2xl bg-sun/40 px-4 py-3 font-semibold">
          💡 Tipp: <Link href="/helfen" className="underline">Wähle Themen, bei denen du helfen kannst</Link> – dann bekommst du auch private Anfragen.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={href(undefined)} className={`chip ${!topicId ? "bg-ink text-white" : "bg-white ring-1 ring-black/10"}`}>Alle Themen</Link>
        {topics.map((t) => (
          <Link key={t.id} href={href(t.id)} className={`chip ${topicId === t.id ? "bg-ink text-white" : "bg-white ring-1 ring-black/10"}`}>
            {t.emoji} {t.name}{myTopics.includes(t.id) ? " ⭐" : ""}
          </Link>
        ))}
        <Link href={href(topicId, !onlyOpen)} className={`chip ml-auto ${onlyOpen ? "bg-coral text-white" : "bg-white ring-1 ring-black/10"}`}>
          {onlyOpen ? "✓ Nur offene" : "Nur offene"}
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        {questions.map((q) => <QuestionCard key={q.id} q={q} />)}
        {questions.length === 0 && (
          <div className="card text-center text-muted">Hier ist es noch ruhig. Trau dich und stell die erste Frage! 🌱</div>
        )}
      </div>
    </div>
  );
}
