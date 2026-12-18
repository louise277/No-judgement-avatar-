"use client";

import { useActionState, useState } from "react";
import { CircleCheck } from "lucide-react";
import { Avatar } from "./Avatar";
import { SubmitButton } from "./forms/SubmitButton";
import { closeQuestionAction, type FormState } from "@/app/actions";
import type { AvatarConfig } from "@/lib/avatar";

type ChatOption = { id: number; nickname: string; avatar: AvatarConfig | null };

/**
 * „Als beantwortet markieren“: Die fragende Person wählt den Chat, der am meisten geholfen hat.
 * Ohne aktive Chats wird die Frage einfach als erledigt markiert.
 */
export function CloseQuestionForm({ questionId, chats, preselect, back = "question", compact = false }: {
  questionId: number; chats: ChatOption[]; preselect?: number; back?: "question" | "chat"; compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<number | undefined>(preselect ?? (chats.length === 1 ? chats[0].id : undefined));
  const [state, action] = useActionState(closeQuestionAction, {} as FormState);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={compact ? "btn-soft py-1.5 text-sm" : "btn-coral"}>
        <CircleCheck className="size-4" aria-hidden />Als beantwortet markieren
      </button>
    );
  }
  return (
    <form action={action} className="pop-in w-full rounded-2xl bg-sky/50 p-4">
      <input type="hidden" name="questionId" value={questionId} />
      <input type="hidden" name="back" value={back} />
      {choice && <input type="hidden" name="solutionChatId" value={choice} />}
      {chats.length > 0 ? (
        <>
          <p className="font-semibold">Wer hat dir am meisten geholfen?</p>
          <p className="text-sm text-muted">Diese Person bekommt +10 Punkte, alle anderen +5. Der gewählte Chat wird danach für alle als Lösung lesbar.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {chats.map((c) => (
              <button key={c.id} type="button" onClick={() => setChoice(c.id)} aria-pressed={choice === c.id}
                className={`flex items-center gap-2 rounded-full bg-white py-1 pr-4 pl-1 text-sm font-medium ring-1 transition ${choice === c.id ? "ring-2 ring-cobalt" : "ring-ink/10 hover:ring-cobalt/50"}`}>
                <Avatar config={c.avatar} size={30} animate={false} />{c.nickname}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="font-semibold">Niemand hat gerade einen Chat offen. Die Frage wird ohne Punkte als erledigt markiert.</p>
      )}
      {state.error && <p className="error-box mt-3">{state.error}</p>}
      <div className="mt-4 flex gap-2">
        <SubmitButton className="btn-primary" disabled={chats.length > 0 && !choice}>Frage abschließen</SubmitButton>
        <button type="button" onClick={() => setOpen(false)} className="btn-soft">Abbrechen</button>
      </div>
    </form>
  );
}
