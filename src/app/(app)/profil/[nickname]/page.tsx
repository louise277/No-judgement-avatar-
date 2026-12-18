import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/services/badges";
import { listTopics } from "@/lib/services/topics";
import { ProfileView } from "@/components/ProfileView";
import { BackToProfile } from "@/components/BackToProfile";

export default async function ProfilePage({ params }: PageProps<"/profil/[nickname]">) {
  const user = await requireUser();
  const db = await getDb();
  const nickname = decodeURIComponent((await params).nickname);
  const [profile, topics] = await Promise.all([getProfile(db, nickname), listTopics(db)]);
  if (!profile) notFound();
  const isMe = profile.nickname === user.nickname;
  return (
    <div>
      {isMe && <BackToProfile />}
      {isMe && <p className="mb-4 rounded-2xl bg-sky/60 px-4 py-2.5 text-sm">So sehen andere dein Profil.</p>}
      <ProfileView p={profile} topicNames={new Map(topics.map((t) => [t.id, t.name]))} />
    </div>
  );
}
