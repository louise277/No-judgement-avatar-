"use client";

import { useActionState, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Avatar } from "./Avatar";
import { AVATAR_OPTIONS, BIRDS, normalizeAvatar, type AvatarConfig } from "@/lib/avatar";
import { EMOTIONS, EMOTION_KEYS, type Emotion } from "@/lib/emotions";
import { Icon } from "@/lib/icons";
import { saveAvatarAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";

const LABELS = {
  head: { none: "Keine", tuft: "Tolle", crest: "Federkrone" },
  accessory: { none: "Nichts", glasses: "Brille", beanie: "Mütze", headphones: "Kopfhörer", scarf: "Schal", bowtie: "Fliege" },
} as const;

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="card">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-lg font-bold">{title}</h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="mt-4 flex flex-wrap gap-3">{children}</div>
    </fieldset>
  );
}

function Option({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`flex w-24 flex-col items-center gap-1.5 rounded-2xl p-2 text-sm font-medium ring-1 transition ${on ? "bg-sky/60 ring-2 ring-cobalt" : "ring-transparent hover:bg-sand"}`}>
      {children}{label}
    </button>
  );
}

function Swatch({ color, on, onClick, label }: { color: string; on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={on}
      className={`size-11 rounded-full ring-offset-2 transition ${on ? "scale-110 ring-2 ring-ink" : "ring-1 ring-ink/10 hover:scale-105"}`}
      style={{ background: color }} />
  );
}

export function AvatarBuilder({ initial, nickname, isNew }: { initial: AvatarConfig | null; nickname: string; isNew: boolean }) {
  const [config, setConfig] = useState<AvatarConfig>(normalizeAvatar(initial));
  const [preview, setPreview] = useState<Emotion | undefined>(undefined);
  const [state, action] = useActionState(saveAvatarAction, {} as FormState);
  const set = <K extends keyof AvatarConfig>(k: K, v: AvatarConfig[K]) => setConfig((c) => ({ ...c, [k]: v }));
  const headless = config.bird === "eule" || config.bird === "papagei";

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[340px_1fr]">
      {Object.entries(config).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}

      <div className="flex flex-col items-center self-start rounded-[2rem] bg-cobalt p-8 text-center text-white lg:sticky lg:top-24">
        <Avatar config={config} emotion={preview} intensity={2} size={220} />
        <p className="mt-5 font-display text-2xl font-bold">{nickname}</p>
        <p className="text-sm text-white/70">{BIRDS[config.bird].label} · so sehen dich die anderen</p>
        <p className="mt-6 text-xs font-semibold tracking-wide text-white/70 uppercase">Gefühle ausprobieren</p>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {EMOTION_KEYS.map((e) => (
            <button key={e} type="button" title={EMOTIONS[e].label} aria-label={EMOTIONS[e].label} aria-pressed={preview === e}
              onClick={() => setPreview(preview === e ? undefined : e)}
              className={`grid size-10 place-items-center rounded-full transition ${preview === e ? "bg-white text-cobalt" : "bg-white/15 hover:bg-white/25"}`}>
              <Icon name={e} className="size-5" />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        <Section title="Vogel">
          {AVATAR_OPTIONS.bird.map((b) => (
            <Option key={b} on={config.bird === b} onClick={() => set("bird", b)} label={BIRDS[b].label}>
              <Avatar config={{ ...config, bird: b, plumage: "natur" }} size={60} animate={false} />
            </Option>
          ))}
        </Section>

        <Section title="Gefieder" hint="„Natur“ nimmt die echten Farben der Vogelart.">
          <button type="button" onClick={() => set("plumage", "natur")} aria-pressed={config.plumage === "natur"}
            className={`h-11 rounded-full px-4 text-sm font-semibold transition ${config.plumage === "natur" ? "bg-ink text-white" : "bg-sand ring-1 ring-ink/10"}`}>Natur</button>
          {AVATAR_OPTIONS.plumage.filter((c) => c !== "natur").map((c) => (
            <Swatch key={c} color={c} on={config.plumage === c} onClick={() => set("plumage", c)} label={`Gefieder ${c}`} />
          ))}
        </Section>

        <Section title="Hintergrund">
          {AVATAR_OPTIONS.bg.map((c) => <Swatch key={c} color={c} on={config.bg === c} onClick={() => set("bg", c)} label={`Hintergrund ${c}`} />)}
        </Section>

        {!headless && (
          <Section title="Kopffedern">
            {AVATAR_OPTIONS.head.map((h) => (
              <Option key={h} on={config.head === h} onClick={() => set("head", h)} label={LABELS.head[h]}>
                <Avatar config={{ ...config, head: h, accessory: "none" }} size={60} animate={false} />
              </Option>
            ))}
          </Section>
        )}

        <Section title="Extra">
          {AVATAR_OPTIONS.accessory.map((a) => (
            <Option key={a} on={config.accessory === a} onClick={() => set("accessory", a)} label={LABELS.accessory[a]}>
              <Avatar config={{ ...config, accessory: a }} size={60} animate={false} />
            </Option>
          ))}
        </Section>

        {state.error && <p className="error-box">{state.error}</p>}
        <SubmitButton className="btn-primary px-7 py-3 text-lg">
          {isNew ? <>Fertig – los geht’s <ArrowRight className="size-5" aria-hidden /></> : "Avatar speichern"}
        </SubmitButton>
      </div>
    </form>
  );
}
