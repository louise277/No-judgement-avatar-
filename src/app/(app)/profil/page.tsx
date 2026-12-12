import Link from "next/link";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/services/badges";
import { listTopics } from "@/lib/services/topics";
import { ProfileView } from "@/components/ProfileView";

export default async function MyProfilePage() {
  const user = await requireUser();
  const db = await getDb();
  const [profile, topics] = await Promise.all([getProfile(db, user.nickname), listTopics(db)]);
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/avatar" className="btn-soft">🎨 Avatar anpassen</Link>
        <Link href="/helfen" className="btn-soft">🤝 Themen bearbeiten</Link>
        <Link href={`/profil/${encodeURIComponent(user.nickname)}`} className="btn-soft">👀 So sehen andere mein Profil</Link>
      </div>
      <ProfileView p={profile!} topicNames={new Map(topics.map((t) => [t.id, t.name]))} />
      <p className="mt-6 text-sm text-muted">🔒 Dein Profil zeigt nur, wobei du hilfst – nie, welche Fragen du gestellt hast.</p>
    </div>
  );
}
