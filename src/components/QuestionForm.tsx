"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { Avatar } from "./Avatar";
import { SubmitButton } from "./forms/SubmitButton";
import { createQuestionAction, suggestExpertsAction, type FormState } from "@/app/actions";
import { EMOTIONS, EMOTION_KEYS, INTENSITIES, type Emotion } from "@/lib/emotions";
import { checkPrivacy } from "@/lib/privacy";
import { Icon, TopicIcon } from "@/lib/icons";
import { Globe, Lock, ShieldAlert, Send, Tags, PenLine, HeartPulse, Users } from "lucide-react";
import type { AvatarConfig } from "@/lib/avatar";

type Topic = { id: number; name: string; icon: string };

function Step({ n, icon: I, title, children }: { n: number; icon: React.ComponentType<{ className?: string }>; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-2xl bg-cobalt text-white"><I className="size-5" /></span>
      <div><p className="text-xs font-semibold tracking-wide text-cobalt uppercase">Schritt {n}</p><h2 className="text-xl font-bold leading-tight">{title}</h2>{children}</div>
    </div>
  );
}
type Expert = Awaited<ReturnType<typeof suggestExpertsAction>>[number];

export function QuestionForm({ topics, avatar, nickname }: { topics: Topic[]; avatar: AvatarConfig | null; nickname: string }) {
  const [state, action] = useActionState(createQuestionAction, {} as FormState);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topicId, setTopicId] = useState<number | null>(null);
  const [emotion, setEmotion] = useState<Emotion | null>(null);
  const [intensity, setIntensity] = useState(2);
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [experts, setExperts] = useState<Expert[] | null>(null);
  const [recipients, setRecipients] = useState<number[]>([]);

  const liveHints = useMemo(() => checkPrivacy(`${title}\n${body}`), [title, body]);

  useEffect(() => {
    if (visibility !== "private" || !topicId) return;
    let cancelled = false;
    suggestExpertsAction(topicId).then((list) => {
      if (cancelled) return;
      setExperts(list);
      setRecipients(list.map((e) => e.id));
    });
    return () => { cancelled = true; };
  }, [visibility, topicId]);

  const toggleRecipient = (id: number) =>
    setRecipients((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id].slice(-3)));

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <input type="hidden" name="topicId" value={topicId ?? ""} />
      <input type="hidden" name="emotion" value={emotion ?? ""} />
      <input type="hidden" name="intensity" value={intensity} />
      <input type="hidden" name="visibility" value={visibility} />
      {visibility === "private" && recipients.map((id) => <input key={id} type="hidden" name="recipient" value={id} />)}

      <div className="space-y-5">
        <section className="card">
          <Step n={1} icon={Tags} title="Worum geht’s?" />
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <button key={t.id} type="button" onClick={() => setTopicId(t.id)} aria-pressed={topicId === t.id}
                className={`chip py-2 ring-1 transition ${topicId === t.id ? "bg-cobalt text-white ring-cobalt" : "bg-white ring-ink/15 hover:ring-cobalt"}`}>
                <TopicIcon name={t.icon} className="size-4" />{t.name}
              </button>
            ))}
          </div>
        </section>

        <section className="card space-y-4">
          <Step n={2} icon={PenLine} title="Deine Frage" />
          <label className="block">
            <span className="label">Frage in einem Satz</span>
            <input className="input" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} required
              placeholder="z. B. Wo trage ich im CRM einen Rückruf ein?" />
          </label>
          <label className="block">
            <span className="label">Details (optional)</span>
            <textarea className="input min-h-32" name="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000}
              placeholder="Was hast du schon probiert? Was verwirrt dich?" />
          </label>
          {liveHints.length > 0 && (
            <div className="rounded-2xl bg-butter/40 px-4 py-3 text-sm">
              <p className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-4" aria-hidden />Schutzcheck: Das könnte verraten, wer du bist</p>
              <ul className="mt-1 list-inside list-disc">
                {liveHints.map((w) => <li key={w.match}><mark className="rounded bg-white px-1">{w.match}</mark> – {w.reason}</li>)}
              </ul>
            </div>
          )}
        </section>

        <section className="card">
          <Step n={3} icon={HeartPulse} title="Wie fühlst du dich mit dieser Frage?">
            <p className="text-sm text-muted">Dein Vogel zeigt es bei dieser Frage. HR sieht nur anonyme Gesamtzahlen.</p>
          </Step>
          <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-6">
            {EMOTION_KEYS.map((e) => (
              <button key={e} type="button" onClick={() => setEmotion(e)} aria-pressed={emotion === e}
                className={`flex flex-col items-center gap-1.5 rounded-2xl p-3 text-sm font-medium ring-1 transition ${emotion === e ? "ring-2 ring-cobalt" : "ring-ink/10 hover:ring-cobalt/50"}`}
                style={emotion === e ? { background: `${EMOTIONS[e].color}1f` } : undefined}>
                <span style={{ color: EMOTIONS[e].color }}><Icon name={e} className="size-6" /></span>{EMOTIONS[e].label}
              </button>
            ))}
          </div>
          <label className="mt-5 block">
            <span className="label">Wie stark? <span className="font-normal text-muted">– {INTENSITIES[intensity as 1 | 2 | 3]}</span></span>
            <input type="range" min={1} max={3} step={1} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} className="w-full accent-cobalt" />
            <span className="flex justify-between text-xs font-medium text-muted"><span>leicht</span><span>mittel</span><span>stark</span></span>
          </label>
        </section>

        <section className="card">
          <Step n={4} icon={Users} title="Wer soll antworten?" />
          <div className="grid gap-3 md:grid-cols-2">
            {([
              ["public", Globe, "Öffentlich ins Board", "Alle Kolleg:innen können helfen."],
              ["private", Lock, "Privat an Expert:innen", "Nur 1–3 passende Helfer:innen sehen die Frage."],
            ] as const).map(([v, I, t, d]) => (
              <button key={v} type="button" onClick={() => setVisibility(v)} aria-pressed={visibility === v}
                className={`flex gap-3 rounded-2xl p-4 text-left ring-1 transition ${visibility === v ? "bg-sky/60 ring-2 ring-cobalt" : "ring-ink/10 hover:ring-cobalt/50"}`}>
                <I className="mt-0.5 size-5 shrink-0 text-cobalt" aria-hidden />
                <span><span className="block font-semibold">{t}</span><span className="text-sm text-muted">{d}</span></span>
              </button>
            ))}
          </div>
          {visibility === "private" && (
            <div className="mt-4">
              {!topicId && <p className="text-sm text-muted">Wähle oben ein Thema, dann schlagen wir passende Personen vor.</p>}
              {topicId && experts === null && <p className="text-sm text-muted">Suche passende Personen …</p>}
              {topicId && experts?.length === 0 && (
                <p className="rounded-2xl bg-butter/40 px-4 py-3 text-sm font-medium">Für dieses Thema hat sich noch niemand als Helfer:in eingetragen. Stell die Frage lieber öffentlich.</p>
              )}
              {experts && experts.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {experts.map((x) => (
                    <button key={x.id} type="button" onClick={() => toggleRecipient(x.id)} aria-pressed={recipients.includes(x.id)}
                      className={`flex items-center gap-2 rounded-2xl p-2 pr-4 ring-1 transition ${recipients.includes(x.id) ? "bg-mint ring-2 ring-cobalt" : "ring-ink/10"}`}>
                      <Avatar config={x.avatar} size={44} animate={false} />
                      <span className="text-left text-sm"><b className="block">{x.nickname}</b>{x.helpful} hilfreiche Antworten hier</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {state.error && <p role="alert" className="error-box">{state.error}</p>}
        {state.warnings && state.warnings.length > 0 ? (
          <div role="alert" className="card ring-2 ring-cherry">
            <p className="flex items-center gap-2 text-lg font-bold"><ShieldAlert className="size-5 text-cherry" aria-hidden />Moment! Deine Frage enthält vielleicht Hinweise auf dich:</p>
            <ul className="mt-2 list-inside list-disc">
              {state.warnings.map((w) => <li key={w.match}><mark className="rounded bg-butter px-1">{w.match}</mark> – {w.reason}</li>)}
            </ul>
            <p className="mt-2 text-sm text-muted">Am besten änderst du diese Stellen oben. Wenn alles okay ist, kannst du trotzdem senden.</p>
            <div className="mt-4 flex gap-3">
              <SubmitButton className="btn-soft" name="confirmed" value="1">Trotzdem senden</SubmitButton>
              <SubmitButton className="btn-primary">Ich habe es angepasst – senden</SubmitButton>
            </div>
          </div>
        ) : (
          <SubmitButton className="btn-primary text-lg" disabled={!topicId || !emotion || title.trim().length < 5}>
            <Send className="size-4" aria-hidden />Frage senden
          </SubmitButton>
        )}
        {(!topicId || !emotion) && <p className="text-sm text-muted">Wähle noch {!topicId ? "ein Thema" : ""}{!topicId && !emotion ? " und " : ""}{!emotion ? "ein Gefühl" : ""}.</p>}
      </div>

      <aside className="card flex flex-col items-center self-start text-center xl:sticky xl:top-6">
        <p className="text-xs font-semibold tracking-wide text-cobalt uppercase">Vorschau</p>
        <Avatar config={avatar} emotion={emotion ?? undefined} intensity={intensity} size={180} />
        <p className="mt-3 font-semibold">{nickname}</p>
        {emotion && <p className="text-sm text-muted">{INTENSITIES[intensity as 1 | 2 | 3]} {EMOTIONS[emotion].label}</p>}
        <p className="mt-3 font-display text-lg font-bold">{title || "Deine Frage erscheint hier …"}</p>
      </aside>
    </form>
  );
}
