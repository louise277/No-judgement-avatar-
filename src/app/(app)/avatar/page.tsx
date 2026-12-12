import { requireUser } from "@/lib/auth";
import { AvatarBuilder } from "@/components/AvatarBuilder";
import { newNicknameAction } from "@/app/actions";

export default async function AvatarPage() {
  const user = await requireUser({ allowNoAvatar: true });
  return (
    <div>
      <h1 className="text-3xl font-black">{user.avatar ? "Avatar anpassen" : "Bau dir deinen Avatar 🎨"}</h1>
      <div className="mt-2 mb-6 max-w-2xl text-muted">
        Dein Avatar ist dein Gesicht im Tool. Niemand sieht deinen echten Namen – auch HR nicht.
        Dein Fantasiename gefällt dir nicht?{" "}
        <form action={newNicknameAction} className="inline"><button className="font-bold text-brand underline">Neuen Namen würfeln 🎲</button></form>
      </div>
      <AvatarBuilder initial={user.avatar} nickname={user.nickname} isNew={!user.avatar} />
    </div>
  );
}
