"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Flag, LogOut, Send, ShieldAlert } from "lucide-react";
import { releaseChatAction, reportAction, sendMessageAction, startChatAction, type FormState } from "@/app/actions";
import { checkPrivacy } from "@/lib/privacy";
import { SubmitButton } from "./forms/SubmitButton";

/** Erste Antwort auf eine Frage – startet einen Chat mit der fragenden Person. */
export function StartChatForm({ questionId, isPrivate, rejoin = false }: { questionId: number; isPrivate: boolean; rejoin?: boolean }) {
  const [state, action] = useActionState(startChatAction, {} as FormState);
  const [body, setBody] = useState("");
  return (
    <form action={action} className="card space-y-3">
      <input type="hidden" name="questionId" value={questionId} />
      <label className="block">
        <span className="label">{rejoin ? "Doch wieder helfen" : "Deine Antwort"}</span>
        <span className="mb-2 block text-sm text-muted">
          Mit deiner Antwort startet ein Chat nur zwischen dir und der fragenden Person{isPrivate ? "" : ". Andere können parallel eigene Chats starten"}.
        </span>
        <textarea name="body" className="input min-h-28" value={body} onChange={(e) => setBody(e.target.value)} required maxLength={4000}
          placeholder="Erklär es so, wie du es dir selbst gewünscht hättest. Freundlich und ohne Wertung." />
      </label>
      {state.error && <p className="error-box">{state.error}</p>}
      <SubmitButton disabled={body.trim().length < 2}><Send className="size-4" aria-hidden />Antworten und Chat starten</SubmitButton>
    </form>
  );
}

/** Eingabefeld im Chat. Für die fragende Person mit Schutzcheck-Hinweis. */
export function ChatComposer({ chatId, isAsker }: { chatId: number; isAsker: boolean }) {
  const [state, action] = useActionState(sendMessageAction, {} as FormState);
  const [body, setBody] = useState("");
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    // Nach erfolgreichem Senden das Feld leeren (bei Fehlern bleibt der Text stehen).
    setLastState(state);
    if (state.message === "sent") setBody("");
  }
  const warnings = isAsker ? checkPrivacy(body) : [];
  return (
    <form action={action} className="border-t border-ink/10 bg-white p-4">
      <input type="hidden" name="chatId" value={chatId} />
      {warnings.length > 0 && (
        <p className="mb-2 flex items-start gap-2 rounded-xl bg-butter/50 px-3 py-2 text-sm">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>Schutzcheck: {warnings.map((w) => `„${w.match}“ (${w.reason})`).join(", ")} könnte verraten, wer du bist.</span>
        </p>
      )}
      <div className="flex items-end gap-2">
        <textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} required maxLength={4000} rows={2}
          aria-label="Nachricht" placeholder="Nachricht schreiben …" className="input min-h-12 flex-1 resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && body.trim().length >= 2) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); }
          }} />
        <SubmitButton className="btn-primary size-12 shrink-0 p-0" pendingText="…" disabled={body.trim().length < 2} aria-label="Senden">
          <Send className="size-5" aria-hidden />
        </SubmitButton>
      </div>
      {state.error && <p className="error-box mt-2">{state.error}</p>}
    </form>
  );
}

export function ReleaseButton({ chatId }: { chatId: number }) {
  const [confirm, setConfirm] = useState(false);
  if (!confirm) {
    return (
      <button type="button" onClick={() => setConfirm(true)} className="btn-soft py-1.5 text-sm">
        <LogOut className="size-4" aria-hidden />Ich komme nicht weiter
      </button>
    );
  }
  return (
    <form action={releaseChatAction} className="flex flex-wrap items-center gap-2 text-sm">
      <input type="hidden" name="chatId" value={chatId} />
      <span>Frage für andere freigeben? Der Chat endet, die Frage bleibt offen.</span>
      <SubmitButton className="btn-coral py-1.5 text-sm">Freigeben</SubmitButton>
      <button type="button" onClick={() => setConfirm(false)} className="text-muted">Abbrechen</button>
    </form>
  );
}

/** Lädt die Seite alle paar Sekunden neu, damit neue Nachrichten von selbst erscheinen. */
export function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}

/** Scrollt den Chat ans Ende, sobald neue Nachrichten da sind. */
export function ScrollToEnd({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: "end" }); }, [count]);
  return <div ref={ref} />;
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
