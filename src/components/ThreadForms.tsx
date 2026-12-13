"use client";

import { useActionState, useState } from "react";
import { answerAction, reportAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";
import { Flag } from "lucide-react";

export function AnswerForm({ questionId, isAsker, isPrivate }: { questionId: number; isAsker: boolean; isPrivate: boolean }) {
  const [state, action] = useActionState(answerAction, {} as FormState);
  const [body, setBody] = useState("");
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    // Nach erfolgreichem Senden das Feld leeren (bei Fehlern bleibt der Text stehen).
    setLastState(state);
    if (state.message === "sent") setBody("");
  }
  return (
    <form action={action} className="card space-y-3">
      <input type="hidden" name="questionId" value={questionId} />
      <label className="block">
        <span className="label">{isAsker ? "Rückfrage oder Danke schreiben" : isPrivate ? "Deine Antwort (nur ihr seht diesen Chat)" : "Deine Antwort"}</span>
        <textarea name="body" className="input min-h-28" value={body} onChange={(e) => setBody(e.target.value)} required maxLength={4000}
          placeholder={isAsker ? "Danke! Eine Sache noch …" : "Erklär es so, wie du es dir selbst gewünscht hättest. Freundlich und ohne Wertung."} />
      </label>
      {state.error && <p className="error-box">{state.error}</p>}
      <SubmitButton disabled={body.trim().length < 2}>{isAsker ? "Senden" : "Antwort senden"}</SubmitButton>
    </form>
  );
}

export function ReportButton({ questionId, answerId }: { questionId?: number; answerId?: number }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(reportAction, {} as FormState);
  if (state.message) return <span className="text-xs font-semibold text-cobalt">{state.message}</span>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-cherry"><Flag className="size-3" aria-hidden />Melden</button>;
  return (
    <form action={action} className="flex w-full flex-wrap items-center gap-2 text-sm">
      {questionId && <input type="hidden" name="questionId" value={questionId} />}
      {answerId && <input type="hidden" name="answerId" value={answerId} />}
      <input name="reason" className="input flex-1 py-1.5" placeholder="Was ist nicht in Ordnung? (anonym)" maxLength={500} />
      <SubmitButton className="btn-coral py-1.5">Melden</SubmitButton>
      <button type="button" onClick={() => setOpen(false)} className="text-muted">Abbrechen</button>
      {state.error && <p className="error-box w-full">{state.error}</p>}
    </form>
  );
}
