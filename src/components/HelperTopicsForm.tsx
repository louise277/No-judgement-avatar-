"use client";

import { useActionState, useState } from "react";
import { saveHelperTopicsAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";

export function HelperTopicsForm({ topics, selected }: { topics: { id: number; name: string; emoji: string }[]; selected: number[] }) {
  const [state, action] = useActionState(saveHelperTopicsAction, {} as FormState);
  const [chosen, setChosen] = useState<number[]>(selected);
  return (
    <form action={action} className="card space-y-5">
      <div className="flex flex-wrap gap-3">
        {topics.map((t) => {
          const on = chosen.includes(t.id);
          return (
            <label key={t.id} className={`cursor-pointer rounded-2xl px-4 py-3 font-bold ring-2 transition ${on ? "bg-mint/20 ring-mint" : "ring-black/10 hover:ring-mint/50"}`}>
              <input type="checkbox" name="topic" value={t.id} checked={on} className="sr-only"
                onChange={() => setChosen((c) => (on ? c.filter((x) => x !== t.id) : [...c, t.id]))} />
              {on ? "✓ " : ""}{t.emoji} {t.name}
            </label>
          );
        })}
      </div>
      {state.message && <p className="rounded-2xl bg-mint/20 px-4 py-3 font-semibold">{state.message}</p>}
      <SubmitButton>Speichern</SubmitButton>
    </form>
  );
}
