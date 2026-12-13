import Link from "next/link";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listRequestsForMe } from "@/lib/services/questions";
import { QuestionCard } from "@/components/QuestionCard";

export default async function RequestsPage() {
  const user = await requireUser();
  const questions = await listRequestsForMe(await getDb(), user.id);
  return (
    <div>
      <h1 className="text-5xl font-extrabold">Anfragen an mich</h1>
      <p className="mt-1 text-muted">Diese Fragen wurden privat an dich geschickt, weil du bei dem Thema hilfst. Nur du und die fragende Person sehen den Chat.</p>
      <div className="mt-8 space-y-4">
        {questions.map((q) => <QuestionCard key={q.id} q={q} />)}
        {questions.length === 0 && (
          <div className="card text-center text-muted">
            Noch keine Anfragen. <Link href="/helfen" className="font-semibold text-cobalt underline">Trag Themen ein</Link>, bei denen du helfen kannst.
          </div>
        )}
      </div>
    </div>
  );
}
