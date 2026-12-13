import Link from "next/link";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listMyQuestions } from "@/lib/services/questions";
import { QuestionCard } from "@/components/QuestionCard";

export default async function MyQuestionsPage() {
  const user = await requireUser();
  const questions = await listMyQuestions(await getDb(), user.id);
  return (
    <div>
      <h1 className="text-5xl font-extrabold">Meine Fragen</h1>
      <p className="mt-1 text-muted">Nur du siehst diese Übersicht.</p>
      <div className="mt-8 space-y-4">
        {questions.map((q) => <QuestionCard key={q.id} q={q} />)}
        {questions.length === 0 && (
          <div className="card text-center">
            <p className="text-muted">Du hast noch nichts gefragt. Jede große Expertin hat mal mit einer Frage angefangen.</p>
            <Link href="/fragen/neu" className="btn-primary mt-4">Erste Frage stellen</Link>
          </div>
        )}
      </div>
    </div>
  );
}
