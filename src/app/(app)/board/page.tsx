import Link from "next/link";
import { Lightbulb, PenLine, Sprout, Star } from "lucide-react";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listBoard } from "@/lib/services/questions";
import { getHelperTopicIds, listTopics } from "@/lib/services/topics";
import { QuestionCard } from "@/components/QuestionCard";
import { TopicIcon } from "@/lib/icons";
import { AwardsBoard } from "@/components/AwardsBoard";
import { getLeaderboard } from "@/lib/services/badges";

export default async function BoardPage({ searchParams }: PageProps<"/board">) {
  const user = await requireUser();
  const sp = await searchParams;
  const db = await getDb();
  const topicId = Number(sp.thema) || undefined;
  const onlyOpen = sp.offen === "1";
  const [topics, questions, myTopics, leaders] = await Promise.all([listTopics(db), listBoard(db, { topicId, onlyOpen }), getHelperTopicIds(db, user.id), getLeaderboard(db, user.id)]);
  const href = (t?: number, open = onlyOpen) => `/board?${new URLSearchParams({ ...(t ? { thema: String(t) } : {}), ...(open ? { offen: "1" } : {}) })}`;
  const pill = (on: boolean) => `chip ring-1 transition ${on ? "bg-ink text-white ring-ink" : "bg-white ring-ink/10 hover:ring-cobalt"}`;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-wide text-cobalt uppercase">Ich helfe gern</p>
          <h1 className="mt-1 text-5xl font-extrabold">Fragen-Board</h1>
          <p className="mt-2 text-muted">Hier kann jede:r helfen. Jede Antwort zählt – und bringt dir Punkte.</p>
        </div>
        <Link href="/fragen/neu" className="btn-primary"><PenLine className="size-4" aria-hidden />Frage stellen</Link>
      </div>

      {myTopics.length === 0 && (
        <p className="mt-6 flex items-center gap-3 rounded-2xl bg-butter/50 px-5 py-3 font-medium">
          <Lightbulb className="size-5 shrink-0" aria-hidden />
          <span><Link href="/helfen" className="font-semibold underline">Wähle Themen, bei denen du helfen kannst</Link> – dann bekommst du auch private Anfragen.</span>
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href={href(undefined)} className={pill(!topicId)}>Alle Themen</Link>
        {topics.map((t) => (
          <Link key={t.id} href={href(t.id)} className={pill(topicId === t.id)}>
            <TopicIcon name={t.icon} className="size-3.5" />{t.name}{myTopics.includes(t.id) && <Star className="size-3 fill-current" aria-label="dein Thema" />}
          </Link>
        ))}
        <Link href={href(topicId, !onlyOpen)} className={`ml-auto ${onlyOpen ? "chip bg-cherry text-white" : pill(false)}`}>Nur offene</Link>
      </div>

      <div className="mt-6 space-y-4">
        {questions.map((q) => <QuestionCard key={q.id} q={q} />)}
        {questions.length === 0 && (
          <div className="card flex flex-col items-center gap-2 text-center text-muted"><Sprout className="size-8 text-cobalt" aria-hidden />Hier ist es noch ruhig. Trau dich und stell die erste Frage!</div>
        )}
      </div>

      <AwardsBoard variant="full" top={leaders.top} me={leaders.me} topicNames={new Map(topics.map((t) => [t.id, t.name]))} />
    </div>
  );
}
