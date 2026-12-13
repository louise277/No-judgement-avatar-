import Link from "next/link";
import { Eye, HandHeart, Lock, Palette } from "lucide-react";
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
        <Link href="/avatar" className="btn-soft"><Palette className="size-4" aria-hidden />Avatar anpassen</Link>
        <Link href="/helfen" className="btn-soft"><HandHeart className="size-4" aria-hidden />Themen bearbeiten</Link>
        <Link href={`/profil/${encodeURIComponent(user.nickname)}`} className="btn-soft"><Eye className="size-4" aria-hidden />So sehen andere mein Profil</Link>
      </div>
      <ProfileView p={profile!} topicNames={new Map(topics.map((t) => [t.id, t.name]))} />
      <p className="mt-6 flex items-center gap-2 text-sm text-muted"><Lock className="size-4" aria-hidden />Dein Profil zeigt nur, wobei du hilfst – nie, welche Fragen du gestellt hast.</p>
    </div>
  );
}
