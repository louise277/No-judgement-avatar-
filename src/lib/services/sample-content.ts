import type { AvatarConfig } from "@/lib/avatar";
import type { Emotion } from "@/lib/emotions";

// Ausgedachte Beispielinhalte für Demos – keine echten Personen, keine echten Daten.

/** Abzeichen der Beispiel-Vögel, damit das Awards Board in der Demo gefüllt ist. */
export const SAMPLE_USERS: { email: string; nickname: string; avatar: AvatarConfig; points: number; badges: string[] }[] = [
  { email: "komet@beispiel.invalid", nickname: "Beispiel: Mutiger Komet", avatar: { bird: "spatz", plumage: "natur", bg: "#BFEBD9", head: "tuft", accessory: "none" }, points: 5, badges: ["mutige-frage", "erste-hilfe"] },
  { email: "kompass@beispiel.invalid", nickname: "Beispiel: Kluger Kompass", avatar: { bird: "eule", plumage: "natur", bg: "#FFD25C", head: "none", accessory: "glasses" }, points: 84, badges: ["erste-hilfe", "hilfreich-1", "hilfreich-5", "mutige-frage"] },
  { email: "mond@beispiel.invalid", nickname: "Beispiel: Ruhiger Mond", avatar: { bird: "pinguin", plumage: "natur", bg: "#D9DBFF", head: "none", accessory: "headphones" }, points: 37, badges: ["erste-hilfe", "hilfreich-1", "mutige-frage"] },
  { email: "wind@beispiel.invalid", nickname: "Beispiel: Leiser Wind", avatar: { bird: "flamingo", plumage: "natur", bg: "#FEC6E9", head: "none", accessory: "beanie" }, points: 0, badges: ["mutige-frage"] },
  { email: "funke@beispiel.invalid", nickname: "Beispiel: Heller Funke", avatar: { bird: "papagei", plumage: "natur", bg: "#E7E5D3", head: "none", accessory: "scarf" }, points: 22, badges: ["mutige-frage", "erste-hilfe", "hilfreich-1"] },
  { email: "nebel@beispiel.invalid", nickname: "Beispiel: Sanfter Nebel", avatar: { bird: "rotkehlchen", plumage: "natur", bg: "#0212EE", head: "none", accessory: "bowtie" }, points: 12, badges: ["mutige-frage", "erste-hilfe"] },
];

type SampleChat = {
  helper: number;
  status: "open" | "closed";
  isSolution?: boolean;
  messages: { by: "asker" | "helper"; body: string }[];
};

type SampleQuestion = {
  key: string; topic: string; author: number; title: string; body: string;
  emotion: Emotion; intensity: 1 | 2 | 3; hoursAgo: number; solved: boolean;
  chats: SampleChat[];
  /**
   * Vorgeschriebener Dialog, wenn eine echte Person hilft: Nachricht 1 der Beispiel-Person kommt nach
   * der ersten Antwort, Nachricht 2 nach der zweiten – danach schließt sie die Frage mit diesem Chat als Lösung.
   */
  script?: [string, string];
};

export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    key: "crm-rueckruf", topic: "Neues CRM-Tool", author: 0, emotion: "ueberfordert", intensity: 3, hoursAgo: 52, solved: true,
    title: "Wo trage ich im neuen CRM ein, dass ein Kunde zurückgerufen werden soll?",
    body: "Alle tun so, als wäre das selbsterklärend. Ich finde die Funktion einfach nicht und will nicht schon wieder fragen.",
    chats: [
      { helper: 1, status: "closed", isSolution: true, messages: [
        { by: "helper", body: "Öffne den Kontakt, dann oben rechts auf „Aufgabe“ und als Typ „Rückruf“ wählen." },
        { by: "asker", body: "Ah! Und wie sehe ich dann, wann ich anrufen muss?" },
        { by: "helper", body: "Wenn du ein Fälligkeitsdatum setzt, taucht der Rückruf in deiner Tagesliste auf der Startseite auf. Hat bei mir auch eine Woche gedauert." },
        { by: "asker", body: "Perfekt, gefunden. Danke dir!" },
      ] },
      { helper: 2, status: "closed", messages: [
        { by: "helper", body: "Ich glaube, es geht auch über die Notizen – bin mir aber nicht sicher." },
      ] },
    ],
  },
  {
    key: "review-retro", topic: "Agile Methoden & Scrum", author: 3, emotion: "unsicher", intensity: 2, hoursAgo: 26, solved: false,
    title: "Was ist eigentlich der Unterschied zwischen Sprint Review und Retro?",
    body: "Die Begriffe fallen ständig und ich nicke immer nur.",
    chats: [
      { helper: 2, status: "open", messages: [
        { by: "helper", body: "Review: Was haben wir gebaut? Retro: Wie haben wir zusammengearbeitet?" },
        { by: "asker", body: "Okay … und wer ist bei welchem Termin dabei?" },
      ] },
    ],
    script: [
      "Danke dir! Das hilft schon. Kurze Rückfrage: Muss ich in der Retro auch selbst etwas vorbereiten, oder reicht es, einfach dabei zu sein?",
      "Super, jetzt ist es mir klar. Vielen Dank – ich markiere die Frage als beantwortet!",
    ],
  },
  {
    key: "ki-kundendaten", topic: "KI-Tools im Alltag", author: 0, emotion: "neugierig", intensity: 1, hoursAgo: 9, solved: false,
    title: "Darf ich Kundendaten in den KI-Assistenten kopieren?",
    body: "Ich würde gern lange E-Mails zusammenfassen lassen, bin aber unsicher, was erlaubt ist.",
    chats: [],
    script: [
      "Oh, gut zu wissen, danke! Weißt du zufällig, wo das offiziell steht? Ich würde es gern einmal selbst nachlesen.",
      "Gefunden – danke, dass du dir die Zeit genommen hast! Damit fühle ich mich viel sicherer. Ich schließe die Frage.",
    ],
  },
  {
    key: "urlaub", topic: "Interne Prozesse", author: 3, emotion: "frustriert", intensity: 2, hoursAgo: 5, solved: false,
    title: "Wie beantrage ich Urlaub im neuen System?",
    body: "Das alte Formular gibt es nicht mehr und mein Antrag kam zurück.",
    chats: [],
    script: [
      "Danke! Muss ich vorher noch mit meiner Teamleitung sprechen, oder läuft die Freigabe automatisch?",
      "Alles klar, hat geklappt. Tausend Dank, das hat mich echt genervt! Frage ist beantwortet.",
    ],
  },
  {
    key: "duplikate", topic: "Excel & Daten", author: 4, emotion: "motiviert", intensity: 2, hoursAgo: 3, solved: false,
    title: "Gibt es einen einfachen Weg, doppelte Einträge zu finden?",
    body: "Ich will das endlich mal richtig lernen statt per Hand zu suchen.",
    chats: [],
    script: [
      "Cool, das probiere ich gleich aus! Geht das auch, wenn die Einträge in zwei verschiedenen Spalten stehen?",
      "Läuft! Danke dir, das spart mir jede Woche bestimmt eine Stunde. Ich markiere die Frage als beantwortet.",
    ],
  },
  {
    key: "pivot", topic: "Excel & Daten", author: 5, emotion: "gestresst", intensity: 3, hoursAgo: 75, solved: true,
    title: "Meine Pivot-Tabelle zeigt plötzlich alte Zahlen – was mache ich falsch?",
    body: "Morgen ist die Abgabe und ich traue mich nicht, nochmal im Team zu fragen.",
    chats: [
      { helper: 1, status: "closed", isSolution: true, messages: [
        { by: "helper", body: "Klick in die Pivot-Tabelle und dann auf „Daten → Alle aktualisieren“. Die Tabelle merkt sich sonst den alten Stand." },
        { by: "asker", body: "Oh nein, so einfach?! Es geht. Danke, du hast meinen Abend gerettet." },
      ] },
    ],
  },
  {
    key: "daily", topic: "Agile Methoden & Scrum", author: 4, emotion: "unsicher", intensity: 1, hoursAgo: 14, solved: false,
    title: "Wie ausführlich muss ich im Daily erzählen?",
    body: "Ich habe das Gefühl, ich rede immer zu lang – oder zu kurz.",
    chats: [
      { helper: 5, status: "open", messages: [
        { by: "helper", body: "Faustregel: Was hast du gestern geschafft, was machst du heute, wo hängst du? Maximal eine Minute." },
      ] },
    ],
    script: [
      "Danke! Und was mache ich, wenn ich gerade gar nichts Spannendes zu berichten habe?",
      "Das nimmt mir echt Druck raus. Danke dir! Ich markiere die Frage als beantwortet.",
    ],
  },
  {
    key: "reisekosten", topic: "Interne Prozesse", author: 5, emotion: "neugierig", intensity: 2, hoursAgo: 1, solved: false,
    title: "Wer genehmigt jetzt eigentlich Reisekosten?",
    body: "Seit der Umstellung weiß ich nicht mehr, an wen ich meine Belege schicken soll.",
    chats: [],
    script: [
      "Ah, danke! Muss ich die Belege dann noch zusätzlich auf Papier abgeben?",
      "Perfekt, dann reiche ich das heute noch ein. Danke für deine Hilfe – Frage ist beantwortet!",
    ],
  },
];

/** Vorgeschriebene Antworten der Beispiel-Personen, nach Fragen-Schlüssel. */
export const SAMPLE_SCRIPTS: Record<string, readonly string[]> = Object.fromEntries(
  SAMPLE_QUESTIONS.filter((q) => q.script).map((q) => [q.key, q.script!]),
);
