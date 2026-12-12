import { ResetForm } from "@/components/forms/AuthForms";

export default async function ResetPage({ searchParams }: PageProps<"/passwort-neu">) {
  const token = String((await searchParams).token ?? "");
  return (
    <>
      <h1 className="mb-1 text-2xl font-black">Neues Passwort</h1>
      <p className="mb-6 text-muted">Wähle ein neues Passwort für dein Konto.</p>
      <ResetForm token={token} />
    </>
  );
}
