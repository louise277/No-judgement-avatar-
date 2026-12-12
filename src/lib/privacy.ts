/**
 * Schutzcheck (ohne KI): findet Textstellen, die verraten könnten, wer fragt.
 * Er warnt nur – die Person entscheidet selbst, ob sie die Frage anpasst.
 * Später kann hier eine KI andocken; die Rückgabeform bleibt gleich.
 */
export type PrivacyWarning = { match: string; reason: string };

const FIRST_NAMES = [
  "Anna", "Maria", "Lena", "Laura", "Julia", "Sarah", "Lisa", "Katharina", "Sophie", "Lea", "Hannah", "Emma",
  "Mia", "Lina", "Clara", "Johanna", "Sandra", "Nicole", "Stefanie", "Sabine", "Petra", "Andrea", "Claudia",
  "Melanie", "Christina", "Jessica", "Jana", "Nina", "Franziska", "Martina", "Susanne", "Monika", "Ursula",
  "Thomas", "Michael", "Andreas", "Stefan", "Christian", "Markus", "Daniel", "Tobias", "Jan", "Felix",
  "Lukas", "Jonas", "Max", "Paul", "Leon", "Tim", "Florian", "Sebastian", "Alexander", "Philipp", "Simon",
  "Matthias", "Martin", "Frank", "Peter", "Klaus", "Jürgen", "Uwe", "Wolfgang", "Dirk", "Oliver", "Sven",
  "Kevin", "Dennis", "Patrick", "Marco", "Mehmet", "Ali", "Ahmet", "Fatma", "Ayşe", "Elif",
  "Ben", "Finn", "Noah", "Elias", "Luca", "Moritz", "David", "Niklas", "Fabian", "Julian", "Benjamin",
];

const RULES: { re: RegExp; reason: string }[] = [
  { re: /[\w.+-]+@[\w-]+\.[\w.]+/g, reason: "E-Mail-Adresse" },
  { re: /(?:\+|\b0)\d[\d\s/-]{6,}\d/g, reason: "Telefonnummer" },
  { re: /\b(?:Herr|Frau|Hr\.|Fr\.)\s+[A-ZÄÖÜ][\wäöüß-]+/g, reason: "Name einer Person" },
  { re: /\b(?:mein Name ist|ich hei(?:ß|ss)e|ich bin (?:der|die))\s+[A-ZÄÖÜ][\wäöüß-]+/gi, reason: "Dein Name" },
  { re: /\b(?:Personal|Mitarbeiter|Ausweis)[- ]?(?:nummer|nr\.?|ID)\b[:\s#]*\w*/gi, reason: "Personal- oder Ausweisnummer" },
  { re: /\b(?:mein(?:e[mnr]?)?|unser(?:e[mnr]?)?)\s+(?:Team|Abteilung|Chef(?:in)?|Teamleit(?:er|erin|ung)|Vorgesetzte[rn]?|Projekt)\s+[A-ZÄÖÜ][\wäöüß-]+/g, reason: "Konkretes Team, Projekt oder Vorgesetzte:r" },
  { re: /\b(?:seit|vor)\s+(?:gestern|heute|\d+\s+Tag(?:en)?)\s+(?:im|in der|neu)\b/gi, reason: "Hinweis darauf, dass du neu bist" },
  { re: new RegExp(`\\b(?:${FIRST_NAMES.join("|")})\\b`, "g"), reason: "Vorname" },
];

export function checkPrivacy(text: string): PrivacyWarning[] {
  const seen = new Set<string>();
  const warnings: PrivacyWarning[] = [];
  for (const { re, reason } of RULES) {
    for (const m of text.matchAll(re)) {
      const match = m[0].trim();
      if (!seen.has(match.toLowerCase())) {
        seen.add(match.toLowerCase());
        warnings.push({ match, reason });
      }
    }
  }
  return warnings;
}
