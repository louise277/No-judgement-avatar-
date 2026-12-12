import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/services/badges";
import { listTopics } from "@/lib/services/topics";
import { ProfileView } from "@/components/ProfileView";

export default async function ProfilePage({ params }: PageProps<"/profil/[nickname]">) {
  await requireUser();
  const db = await getDb();
  const nickname = decodeURIComponent((await params).nickname);
  const [profile, topics] = await Promise.all([getProfile(db, nickname), listTopics(db)]);
  if (!profile) notFound();
  return <ProfileView p={profile} topicNames={new Map(topics.map((t) => [t.id, t.name]))} />;
}
