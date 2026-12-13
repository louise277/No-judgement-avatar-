"use client";

import { useActionState, useState } from "react";
import { loginAction, registerAction, resetAction, setupAction, type FormState } from "@/app/actions";
import { SubmitButton } from "./SubmitButton";
import { Lock } from "lucide-react";

const initial: FormState = {};

function ErrorBox({ state }: { state: FormState }) {
  return state.error ? <p role="alert" className="error-box">{state.error}</p> : null;
}

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" required {...props} />
    </label>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initial);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="space-y-4">
      <Field label="E-Mail" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Passwort" name="password" type="password" autoComplete="current-password" />
      <ErrorBox state={state} />
      <SubmitButton className="btn-primary w-full">Anmelden</SubmitButton>
    </form>
  );
}

export function RegisterForm({ token }: { token: string }) {
  const [state, action] = useActionState(registerAction, initial);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label="E-Mail" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Passwort (mind. 8 Zeichen)" name="password" type="password" minLength={8} autoComplete="new-password" />
      <Field label="Passwort wiederholen" name="password2" type="password" minLength={8} autoComplete="new-password" />
      <p className="flex gap-2 text-sm text-muted"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden />Deine E-Mail sehen nur die Betreiber:innen des Tools, nie deine Kolleg:innen oder HR.</p>
      <ErrorBox state={state} />
      <SubmitButton className="btn-primary w-full">Konto anlegen</SubmitButton>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetAction, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label="Neues Passwort (mind. 8 Zeichen)" name="password" type="password" minLength={8} autoComplete="new-password" />
      <Field label="Passwort wiederholen" name="password2" type="password" minLength={8} autoComplete="new-password" />
      <ErrorBox state={state} />
      <SubmitButton className="btn-primary w-full">Passwort speichern</SubmitButton>
    </form>
  );
}

export function SetupForm() {
  const [state, action] = useActionState(setupAction, initial);
  return (
    <form action={action} className="space-y-4">
      <Field label="Einrichtungscode (SETUP_CODE)" name="code" type="password" />
      <Field label="Deine E-Mail" name="email" type="email" autoComplete="email" />
      <Field label="Passwort (mind. 8 Zeichen)" name="password" type="password" minLength={8} autoComplete="new-password" />
      <ErrorBox state={state} />
      <SubmitButton className="btn-primary w-full">Tool einrichten</SubmitButton>
    </form>
  );
}
