"use client";

import { useActionState, useState } from "react";
import { saveHelperTopicsAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./forms/SubmitButton";
import { TopicIcon } from "@/lib/icons";
import { Check } from "lucide-react";

export function HelperTopicsForm({ topics, selected }: { topics: { id: number; name: string; icon: string }[]; selected: number[] }) {
  const [state, action] = useActionState(saveHelperTopicsAction, {} as FormState);
  const [chosen, setChosen] = useState<number[]>(selected);
  return (
    <form action={action} className="card space-y-5">
      <div className="flex flex-wrap gap-3">
        {topics.map((t) => {
          const on = chosen.includes(t.id);
          return (
            <label key={t.id} className={`flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-3 font-medium ring-1 transition ${on ? "bg-cobalt text-white ring-cobalt" : "bg-white ring-ink/15 hover:ring-cobalt"}`}>
              <input type="checkbox" name="topic" value={t.id} checked={on} className="sr-only"
                onChange={() => setChosen((c) => (on ? c.filter((x) => x !== t.id) : [...c, t.id]))} />
              {on ? <Check className="size-4" aria-hidden /> : <TopicIcon name={t.icon} className="size-4" />}{t.name}
            </label>
          );
        })}
      </div>
      {state.message && <p className="rounded-2xl bg-mint px-4 py-3 font-medium">{state.message}</p>}
      <SubmitButton>Speichern</SubmitButton>
    </form>
  );
}
