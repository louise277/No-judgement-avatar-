import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getDb } from "@/db";
import { hasAnyUser } from "@/lib/services/accounts";
import { SetupForm } from "@/components/forms/AuthForms";

export default async function SetupPage() {
  await connection(); // immer zur Laufzeit prüfen, nie beim Build
  if (await hasAnyUser(await getDb())) redirect("/login");
  return (
    <>
      <h1 className="mb-1 text-2xl font-black">Einrichtung 🛠️</h1>
      <p className="mb-6 text-muted">Lege das erste Konto an. Es wird Betreiber-Konto und kann Kolleg:innen einladen.</p>
      <SetupForm />
    </>
  );
}
