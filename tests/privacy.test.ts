import { describe, expect, it } from "vitest";
import { checkPrivacy } from "@/lib/privacy";

describe("Schutzcheck", () => {
  it("erkennt E-Mail, Telefonnummer, Namen und Team-Hinweise", () => {
    const w = checkPrivacy("Hallo, ich bin die Anna aus meinem Team Vertrieb, erreichbar unter anna.m@firma.de oder 0171 2345678. Frau Schulz meinte …");
    const reasons = w.map((x) => x.reason);
    expect(reasons).toContain("E-Mail-Adresse");
    expect(reasons).toContain("Telefonnummer");
    expect(reasons).toContain("Name einer Person");
    expect(reasons).toContain("Dein Name");
    expect(reasons).toContain("Konkretes Team, Projekt oder Vorgesetzte:r");
  });

  it("lässt neutrale Fragen ohne Warnung durch", () => {
    expect(checkPrivacy("Wie lege ich im CRM eine Rückruf-Aufgabe an? Ich finde die Funktion nicht.")).toEqual([]);
  });
});
