"use client";

import { useActionState, useState } from "react";
import { addTopicAction, createInviteAction, createResetLinkAction, renameTopicAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";

function CopyLink({ path, note }: { path: string; note?: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? path : `${window.location.origin}${path}`;
  return (
    <div className="pop-in mt-3 rounded-2xl bg-mint/20 p-3 text-sm">
      {note && <p className="mb-1 font-bold">{note}</p>}
      <div className="flex gap-2">
        <input readOnly value={url} className="input py-1.5 font-mono text-xs" onFocus={(e) => e.target.select()} />
        <button type="button" className="btn-soft py-1.5" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}>
          {copied ? "✓ Kopiert" : "Kopieren"}
        </button>
      </div>
    </div>
  );
}

export function InviteForm() {
  const [state, action] = useActionState(createInviteAction, {} as FormState);
  return (
    <form action={action}>
      <div className="flex flex-wrap gap-3">
        <SubmitButton name="hr" value="0">➕ Einladungslink erstellen</SubmitButton>
        <SubmitButton name="hr" value="1" className="btn-soft">➕ Einladung mit HR-Zugang</SubmitButton>
      </div>
      {state.link && <CopyLink path={state.link} note={`${state.message}: 14 Tage gültig, einmal nutzbar. Schick den Link der Person direkt.`} />}
    </form>
  );
}

export function ResetLinkForm({ userId }: { userId: number }) {
  const [state, action] = useActionState(createResetLinkAction, {} as FormState);
  return (
    <form action={action} className="w-full">
      <input type="hidden" name="userId" value={userId} />
      <SubmitButton className="text-xs font-bold text-brand hover:underline" pendingText="…">Passwort-Link</SubmitButton>
      {state.link && <CopyLink path={state.link} note="48 Stunden gültig, einmal nutzbar." />}
    </form>
  );
}

export function AddTopicForm() {
  const [state, action] = useActionState(addTopicAction, {} as FormState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <label><span className="label">Emoji</span><input name="emoji" className="input w-20 text-center" defaultValue="💡" maxLength={4} /></label>
      <label className="flex-1"><span className="label">Neues Thema</span><input name="name" className="input" required minLength={2} maxLength={60} placeholder="z. B. Neues Ticketsystem" /></label>
      <SubmitButton>Hinzufügen</SubmitButton>
      {state.error && <p className="error-box w-full">{state.error}</p>}
    </form>
  );
}

export function RenameTopicForm({ id, name, emoji }: { id: number; name: string; emoji: string }) {
  const [state, action] = useActionState(renameTopicAction, {} as FormState);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input name="emoji" className="input w-16 py-1.5 text-center" defaultValue={emoji} maxLength={4} />
      <input name="name" className="input py-1.5" defaultValue={name} required minLength={2} maxLength={60} />
      <SubmitButton className="btn-soft py-1.5" pendingText="…">Speichern</SubmitButton>
      {state.message && <span className="text-sm font-bold text-[#138a69]">✓</span>}
      {state.error && <span className="text-sm text-coral">{state.error}</span>}
    </form>
  );
}
