"use client";

import { useActionState, useState } from "react";
import { addTopicAction, createInviteAction, createResetLinkAction, renameTopicAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";
import { Check, Copy, Plus } from "lucide-react";
import { TOPIC_ICONS, TOPIC_ICON_KEYS, TopicIcon } from "@/lib/icons";

/** Auswahl eines Themen-Icons als Dropdown. */
function IconSelect({ defaultValue }: { defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky text-cobalt"><TopicIcon name={value} className="size-5" /></span>
      <select name="icon" value={value} onChange={(e) => setValue(e.target.value)} className="input w-40 py-2" aria-label="Icon">
        {TOPIC_ICON_KEYS.map((k) => <option key={k} value={k}>{TOPIC_ICONS[k].label}</option>)}
      </select>
    </span>
  );
}

function CopyLink({ path, note }: { path: string; note?: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? path : `${window.location.origin}${path}`;
  return (
    <div className="pop-in mt-3 rounded-2xl bg-mint p-3 text-sm">
      {note && <p className="mb-1 font-semibold">{note}</p>}
      <div className="flex gap-2">
        <input readOnly value={url} className="input py-1.5 font-mono text-xs" onFocus={(e) => e.target.select()} />
        <button type="button" className="btn-soft py-1.5" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}>
          {copied ? <><Check className="size-4" aria-hidden />Kopiert</> : <><Copy className="size-4" aria-hidden />Kopieren</>}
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
        <SubmitButton name="hr" value="0"><Plus className="size-4" aria-hidden />Einladungslink erstellen</SubmitButton>
        <SubmitButton name="hr" value="1" className="btn-soft"><Plus className="size-4" aria-hidden />Einladung mit HR-Zugang</SubmitButton>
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
      <SubmitButton className="text-xs font-semibold text-cobalt hover:underline" pendingText="…">Passwort-Link</SubmitButton>
      {state.link && <CopyLink path={state.link} note="48 Stunden gültig, einmal nutzbar." />}
    </form>
  );
}

export function AddTopicForm() {
  const [state, action] = useActionState(addTopicAction, {} as FormState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <label><span className="label">Icon</span><IconSelect defaultValue="lightbulb" /></label>
      <label className="flex-1"><span className="label">Neues Thema</span><input name="name" className="input" required minLength={2} maxLength={60} placeholder="z. B. Neues Ticketsystem" /></label>
      <SubmitButton>Hinzufügen</SubmitButton>
      {state.error && <p className="error-box w-full">{state.error}</p>}
    </form>
  );
}

export function RenameTopicForm({ id, name, icon }: { id: number; name: string; icon: string }) {
  const [state, action] = useActionState(renameTopicAction, {} as FormState);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <IconSelect defaultValue={icon} />
      <input name="name" className="input py-1.5" defaultValue={name} required minLength={2} maxLength={60} />
      <SubmitButton className="btn-soft py-1.5" pendingText="…">Speichern</SubmitButton>
      {state.message && <Check className="size-4 text-cobalt" aria-label="gespeichert" />}
      {state.error && <span className="text-sm text-cherry">{state.error}</span>}
    </form>
  );
}
