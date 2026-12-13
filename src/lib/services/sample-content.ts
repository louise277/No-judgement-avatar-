import type { AvatarConfig } from "@/lib/avatar";
import type { Emotion } from "@/lib/emotions";

// Ausgedachte Beispielinhalte – keine echten Personen.
export const SAMPLE_USERS: { email: string; nickname: string; avatar: AvatarConfig; points: number }[] = [
  { email: "otter@beispiel.invalid", nickname: "Beispiel: Mutiger Komet", avatar: { bird: "spatz", plumage: "natur", bg: "#BFEBD9", head: "tuft", accessory: "none" }, points: 0 },
  { email: "fuchs@beispiel.invalid", nickname: "Beispiel: Kluger Kompass", avatar: { bird: "eule", plumage: "natur", bg: "#FFD25C", head: "none", accessory: "glasses" }, points: 74 },
  { email: "panda@beispiel.invalid", nickname: "Beispiel: Ruhiger Mond", avatar: { bird: "pinguin", plumage: "natur", bg: "#D9DBFF", head: "none", accessory: "headphones" }, points: 32 },
  { email: "igel@beispiel.invalid", nickname: "Beispiel: Leiser Wind", avatar: { bird: "flamingo", plumage: "natur", bg: "#FEC6E9", head: "none", accessory: "beanie" }, points: 0 },
];

type SampleQuestion = {
  topic: string; author: number; title: string; body: string; emotion: Emotion; intensity: 1 | 2 | 3; hoursAgo: number;
  answers: { author: number; body: string; helpful: boolean }[];
};

export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    topic: "Neues CRM-Tool", author: 0, emotion: "ueberfordert", intensity: 3, hoursAgo: 30,
    title: "Wo trage ich im neuen CRM ein, dass ein Kunde zurückgerufen werden soll?",
    body: "Alle tun so, als wäre das selbsterklärend. Ich finde die Funktion einfach nicht und will nicht schon wieder fragen.",
    answers: [{ author: 1, helpful: true, body: "Öffne den Kontakt, dann oben rechts auf „Aufgabe“ → Typ „Rückruf“. Mit Fälligkeitsdatum erscheint er dann in deiner Tagesliste. Hat bei mir auch eine Woche gedauert." }],
  },
  {
    topic: "Agile Methoden & Scrum", author: 3, emotion: "unsicher", intensity: 2, hoursAgo: 20,
    title: "Was ist eigentlich der Unterschied zwischen Sprint Review und Retro?",
    body: "Die Begriffe fallen ständig und ich nicke immer nur.",
    answers: [{ author: 2, helpful: false, body: "Review: Was haben wir gebaut? (Ergebnis zeigen, Feedback holen.) Retro: Wie haben wir zusammengearbeitet? (Prozess verbessern.) Kurz: Review = Produkt, Retro = Team." }],
  },
  {
    topic: "KI-Tools im Alltag", author: 0, emotion: "neugierig", intensity: 1, hoursAgo: 8,
    title: "Darf ich Kundendaten in den KI-Assistenten kopieren?",
    body: "Ich würde gern E-Mails zusammenfassen lassen, bin aber unsicher, was erlaubt ist.",
    answers: [],
  },
  {
    topic: "Interne Prozesse", author: 3, emotion: "frustriert", intensity: 2, hoursAgo: 4,
    title: "Wie beantrage ich Urlaub im neuen System?",
    body: "Das alte Formular gibt es nicht mehr und mein Antrag kam zurück.",
    answers: [],
  },
  {
    topic: "Excel & Daten", author: 0, emotion: "motiviert", intensity: 2, hoursAgo: 2,
    title: "Gibt es einen einfachen Weg, doppelte Einträge zu finden?",
    body: "Ich will das endlich mal richtig lernen statt per Hand zu suchen.",
    answers: [],
  },
];
