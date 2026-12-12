"use client";

import { useActionState, useState } from "react";
import { Avatar } from "./Avatar";
import { AVATAR_OPTIONS, DEFAULT_AVATAR, type AvatarConfig } from "@/lib/avatar";
import { EMOTIONS, EMOTION_KEYS, type Emotion } from "@/lib/emotions";
import { saveAvatarAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";

const LABELS = {
  shape: { title: "Figur", blob: "Knubbel", round: "Kugel", ghost: "Geist", cat: "Katze", bear: "Bär" },
  eyes: { title: "Augen", dots: "Punkte", big: "Groß", sleepy: "Verträumt", sparkle: "Funkelnd" },
  accessory: { title: "Extra", none: "Nichts", glasses: "Brille", beanie: "Mütze", headphones: "Kopfhörer", bow: "Schleife", crown: "Krone" },
} as const;

export function AvatarBuilder({ initial, nickname, isNew }: { initial: AvatarConfig | null; nickname: string; isNew: boolean }) {
  const [config, setConfig] = useState<AvatarConfig>(initial ?? DEFAULT_AVATAR);
  const [preview, setPreview] = useState<Emotion | undefined>(undefined);
  const [state, action] = useActionState(saveAvatarAction, {} as FormState);
  const set = <K extends keyof AvatarConfig>(k: K, v: AvatarConfig[K]) => setConfig((c) => ({ ...c, [k]: v }));

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {Object.entries(config).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}

      <div className="card flex flex-col items-center text-center lg:sticky lg:top-6 lg:self-start">
        <Avatar config={config} emotion={preview} intensity={2} size={200} />
        <p className="mt-3 text-xl font-black">{nickname}</p>
        <p className="text-sm text-muted">So sehen dich die anderen.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-1">
          <span className="w-full text-xs font-bold text-muted">Probier Gefühle aus:</span>
          {EMOTION_KEYS.map((e) => (
            <button key={e} type="button" title={EMOTIONS[e].label} onClick={() => setPreview(preview === e ? undefined : e)}
              className={`rounded-full px-2 py-1 text-xl transition ${preview === e ? "bg-sun" : "hover:bg-black/5"}`}>{EMOTIONS[e].emoji}</button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {(["shape", "eyes", "accessory"] as const).map((key) => (
          <fieldset key={key} className="card">
            <legend className="sr-only">{LABELS[key].title}</legend>
            <h2 className="mb-3 font-black">{LABELS[key].title}</h2>
            <div className="flex flex-wrap gap-3">
              {AVATAR_OPTIONS[key].map((opt) => (
                <button key={opt} type="button" onClick={() => set(key, opt as never)} aria-pressed={config[key] === opt}
                  className={`flex w-24 flex-col items-center rounded-2xl p-2 text-sm font-bold ring-2 transition ${config[key] === opt ? "bg-brand/10 ring-brand" : "ring-transparent hover:bg-black/5"}`}>
                  <Avatar config={{ ...config, [key]: opt }} size={56} animate={false} />
                  {(LABELS[key] as Record<string, string>)[opt]}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset className="card">
          <h2 className="mb-3 font-black">Farbe</h2>
          <div className="flex flex-wrap gap-3">
            {AVATAR_OPTIONS.color.map((col) => (
              <button key={col} type="button" onClick={() => set("color", col)} aria-label={`Farbe ${col}`} aria-pressed={config.color === col}
                className={`h-11 w-11 rounded-full ring-4 transition ${config.color === col ? "ring-ink scale-110" : "ring-white hover:scale-105"}`} style={{ background: col }} />
            ))}
          </div>
        </fieldset>
        {state.error && <p className="error-box">{state.error}</p>}
        <SubmitButton className="btn-primary text-lg">{isNew ? "Fertig – los geht’s! 🚀" : "Avatar speichern"}</SubmitButton>
      </div>
    </form>
  );
}
