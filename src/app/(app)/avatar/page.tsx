import { requireUser } from "@/lib/auth";
import { AvatarBuilder } from "@/components/AvatarBuilder";
import { newNicknameAction } from "@/app/actions";
import { Dices } from "lucide-react";
import { BackToProfile } from "@/components/BackToProfile";

export default async function AvatarPage() {
  const user = await requireUser({ allowNoAvatar: true });
  return (
    <div>
      {user.avatar && <BackToProfile />}
      <h1 className="text-5xl font-extrabold">{user.avatar ? "Avatar anpassen" : "Wähle deinen Vogel"}</h1>
      <div className="mt-3 mb-8 max-w-2xl text-muted">
        Dein Vogel ist dein Gesicht im Tool. Niemand sieht deinen echten Namen – auch HR nicht.
        Dein Fantasiename gefällt dir nicht?{" "}
        <form action={newNicknameAction} className="inline"><button className="inline-flex items-center gap-1 font-semibold text-cobalt underline"><Dices className="size-4" aria-hidden />Neuen Namen würfeln</button></form>
      </div>
      <AvatarBuilder initial={user.avatar} nickname={user.nickname} isNew={!user.avatar} />
    </div>
  );
}
