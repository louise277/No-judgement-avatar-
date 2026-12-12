import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { hasAnyUser } from "@/lib/services/accounts";
import { LoginForm } from "@/components/forms/AuthForms";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/start");
  if (!(await hasAnyUser(await getDb()))) redirect("/setup");
  return (
    <>
      <h1 className="mb-1 text-2xl font-black">Willkommen zurück 👋</h1>
      <p className="mb-6 text-muted">Melde dich an. Drinnen bist du nur dein Avatar.</p>
      <LoginForm />
      <p className="mt-6 text-sm text-muted">Noch kein Konto? Du brauchst einen Einladungslink. Passwort vergessen? Wende dich an die Betreiberin des Tools.</p>
    </>
  );
}
