import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listTopics } from "@/lib/services/topics";
import { QuestionForm } from "@/components/QuestionForm";

export default async function NewQuestionPage() {
  const user = await requireUser();
  const topics = await listTopics(await getDb());
  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-cobalt uppercase">Ich habe eine Frage</p>
      <h1 className="mt-1 text-5xl font-extrabold">Frage stellen</h1>
      <p className="mt-2 mb-8 text-muted">Es gibt keine dummen Fragen. Du fragst als <b className="font-semibold">{user.nickname}</b> – niemand sieht, wer du bist.</p>
      <QuestionForm topics={topics} avatar={user.avatar} nickname={user.nickname} />
    </div>
  );
}
