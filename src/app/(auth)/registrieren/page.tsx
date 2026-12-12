import Link from "next/link";
import { getDb } from "@/db";
import { isInviteValid } from "@/lib/services/accounts";
import { RegisterForm } from "@/components/forms/AuthForms";

export default async function RegisterPage({ searchParams }: PageProps<"/registrieren">) {
  const token = String((await searchParams).einladung ?? "");
  const valid = token && (await isInviteValid(await getDb(), token));
  if (!valid) {
    return (
      <>
        <h1 className="text-2xl font-black">Einladung ungültig 😕</h1>
        <p className="mt-3 text-muted">Dieser Link ist abgelaufen oder wurde schon benutzt. Bitte frag nach einem neuen Einladungslink.</p>
        <Link href="/login" className="btn-soft mt-6">Zur Anmeldung</Link>
      </>
    );
  }
  return (
    <>
      <h1 className="mb-1 text-2xl font-black">Schön, dass du da bist 🎉</h1>
      <p className="mb-6 text-muted">Leg dein Konto an. Danach baust du deinen Avatar.</p>
      <RegisterForm token={token} />
    </>
  );
}
