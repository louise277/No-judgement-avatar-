import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getHelperTopicIds, listTopics } from "@/lib/services/topics";
import { HelperTopicsForm } from "@/components/HelperTopicsForm";
import { BackToProfile } from "@/components/BackToProfile";

export default async function HelpTopicsPage() {
  const user = await requireUser();
  const db = await getDb();
  const [topics, selected] = await Promise.all([listTopics(db), getHelperTopicIds(db, user.id)]);
  return (
    <div className="max-w-3xl">
      <BackToProfile />
      <h1 className="text-5xl font-extrabold">Wobei ich helfe</h1>
      <p className="mt-2 mb-8 text-muted">
        Wähle Themen, bei denen du dich auskennst. Wer privat fragt, bekommt dich dann als Expert:in vorgeschlagen.
        Diese Themen stehen auch in deinem Profil.
      </p>
      <HelperTopicsForm topics={topics} selected={selected} />
    </div>
  );
}
