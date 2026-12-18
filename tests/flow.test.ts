import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import { testDb, setupTeam } from "./helpers";
import { authenticate, createFirstOperator, createInvite, createResetLink, registerWithInvite, resetPassword } from "@/lib/services/accounts";
import { createQuestion, getQuestion, listBoard, suggestExperts } from "@/lib/services/questions";
import { closeQuestion, getChat, listChatsForUser, countUnread, releaseChat, runDemoTick, sendMessage, startChat } from "@/lib/services/chats";
import { SAMPLE_SCRIPTS } from "@/lib/services/sample-content";
import { setHelperTopics } from "@/lib/services/topics";
import { awardBadge, getLeaderboard, getProfile } from "@/lib/services/badges";
import { topicStats } from "@/lib/services/hr";
import { loadSampleContent, removeSampleContent, listAccounts } from "@/lib/services/admin";
import { UserError } from "@/lib/services/errors";

const base = { body: "", emotion: "unsicher", intensity: 2, visibility: "public" as const, recipientIds: [] };

describe("Konten", () => {
  it("Einrichtung geht nur einmal, Einladung nur einmal, falsches Passwort wird abgelehnt", async () => {
    const db = await testDb();
    await createFirstOperator(db, { email: "a@test.invalid", password: "testpasswort1" });
    await expect(createFirstOperator(db, { email: "b@test.invalid", password: "testpasswort1" })).rejects.toThrow(UserError);

    const token = await createInvite(db, { grantHr: false });
    await registerWithInvite(db, { token, email: "c@test.invalid", password: "testpasswort1" });
    await expect(registerWithInvite(db, { token, email: "d@test.invalid", password: "testpasswort1" })).rejects.toThrow(/ungültig/);
    await expect(registerWithInvite(db, { token: "gibtsnicht", email: "e@test.invalid", password: "testpasswort1" })).rejects.toThrow(/ungültig/);

    await expect(authenticate(db, { email: "c@test.invalid", password: "falsch12345" })).rejects.toThrow(/stimmt nicht/);
    await expect(authenticate(db, { email: "C@test.invalid ", password: "testpasswort1" })).resolves.toBeTypeOf("number");
  });

  it("zu kurzes Passwort und doppelte E-Mail werden abgelehnt", async () => {
    const db = await testDb();
    await createFirstOperator(db, { email: "a@test.invalid", password: "testpasswort1" });
    await expect(registerWithInvite(db, { token: await createInvite(db, { grantHr: false }), email: "x@test.invalid", password: "kurz" })).rejects.toThrow(/8 Zeichen/);
    await expect(registerWithInvite(db, { token: await createInvite(db, { grantHr: false }), email: "a@test.invalid", password: "testpasswort1" })).rejects.toThrow(/schon ein Konto/);
  });

  it("Passwort-Reset-Link funktioniert genau einmal", async () => {
    const db = await testDb();
    const id = await createFirstOperator(db, { email: "a@test.invalid", password: "testpasswort1" });
    const token = await createResetLink(db, id);
    await resetPassword(db, { token, password: "neuespasswort" });
    await expect(authenticate(db, { email: "a@test.invalid", password: "neuespasswort" })).resolves.toBe(id);
    await expect(resetPassword(db, { token, password: "nochmalneu1" })).rejects.toThrow(/ungültig/);
  });
});

const pointsOf = async (db: Awaited<ReturnType<typeof testDb>>, id: number) =>
  (await db.select().from(schema.users).where(eq(schema.users.id, id)))[0].points;

describe("Kernablauf: Frage → Chats → beantwortet", () => {
  it("mehrere Chats parallel, Abschluss vergibt +10 für den hilfreichsten und +5 für die anderen", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Wie lege ich eine Aufgabe an?", topicId: t.topicId });
    expect((await listBoard(db, {})).map((q) => q.id)).toContain(qid);

    const a = await startChat(db, qid, t.helper, "Über den Button Aufgabe.");
    const b = await startChat(db, qid, t.other, "Ich glaube über das Menü.");
    expect(a.isNew && b.isNew).toBe(true);
    await sendMessage(db, a.chatId, t.asker, "Welcher Button genau?");
    await sendMessage(db, a.chatId, t.helper, "Oben rechts.");
    expect((await getChat(db, a.chatId, t.asker))!.messages).toHaveLength(3);
    expect((await listBoard(db, {})).find((q) => q.id === qid)!.chatCount).toBe(2);

    await expect(closeQuestion(db, qid, t.asker, null)).rejects.toThrow(/am meisten geholfen/);
    await expect(closeQuestion(db, qid, t.helper, a.chatId)).rejects.toThrow(/Nur die fragende Person/);
    const res = await closeQuestion(db, qid, t.asker, a.chatId);
    expect(res.totalPoints).toBe(15);
    expect(await pointsOf(db, t.helper)).toBe(10);
    expect(await pointsOf(db, t.other)).toBe(5);

    const helperProfile = await getProfile(db, (await db.select().from(schema.users).where(eq(schema.users.id, t.helper)))[0].nickname);
    expect(helperProfile!.badges.map((x) => x.badge)).toEqual(expect.arrayContaining(["erste-hilfe", "hilfreich-1"]));
    expect((await getQuestion(db, qid, t.asker))!.solved).toBe(true);
    await expect(sendMessage(db, a.chatId, t.helper, "Noch was")).rejects.toThrow(/beendet/);
    await expect(startChat(db, qid, t.hr, "Zu spät")).rejects.toThrow(/schon beantwortet/);

    // Helfende sehen die Feier genau einmal.
    expect((await getChat(db, a.chatId, t.helper))!.chat.celebrate).toBe(true);
    expect((await getChat(db, a.chatId, t.helper))!.chat.celebrate).toBe(false);
  });

  it("nach Abschluss ist nur der hilfreichste Chat für andere lesbar, laufende Chats sind privat", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Frage zum Testen", topicId: t.topicId });
    const a = await startChat(db, qid, t.helper, "Antwort A");
    const b = await startChat(db, qid, t.other, "Antwort B");
    expect(await getChat(db, a.chatId, t.hr)).toBeNull();
    await closeQuestion(db, qid, t.asker, a.chatId);
    expect((await getChat(db, a.chatId, t.hr))!.chat.role).toBe("reader");
    expect(await getChat(db, b.chatId, t.hr)).toBeNull();
  });

  it("Freigeben: Helfende:r steigt aus, bekommt keine Punkte, Frage bleibt offen", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Frage zum Freigeben", topicId: t.topicId });
    const a = await startChat(db, qid, t.helper, "Ich versuch's");
    await expect(releaseChat(db, a.chatId, t.asker)).rejects.toThrow(/Nur die helfende Person/);
    await releaseChat(db, a.chatId, t.helper);
    await expect(sendMessage(db, a.chatId, t.helper, "Hallo?")).rejects.toThrow(/beendet/);
    expect((await listBoard(db, { onlyOpen: true })).map((q) => q.id)).toContain(qid);
    await closeQuestion(db, qid, t.asker, null); // ohne aktive Chats: einfach erledigt
    expect(await pointsOf(db, t.helper)).toBe(0);
  });

  it("ungelesene Nachrichten werden gezählt, eigene Frage kann man nicht beantworten", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Frage zum Zählen", topicId: t.topicId });
    await expect(startChat(db, qid, t.asker, "Ich selbst")).rejects.toThrow(/eigene Frage/);
    const a = await startChat(db, qid, t.helper, "Hallo!");
    expect(await countUnread(db, t.asker)).toBe(1);
    await getChat(db, a.chatId, t.asker);
    expect(await countUnread(db, t.asker)).toBe(0);
    expect((await listChatsForUser(db, t.helper)).helping).toHaveLength(1);
  });

  it("Chat verrät nie die E-Mail oder Konto-IDs", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Frage zum Testen", topicId: t.topicId });
    const a = await startChat(db, qid, t.helper, "Antwort");
    const json = JSON.stringify([await getChat(db, a.chatId, t.asker), await getQuestion(db, qid, t.other), await listChatsForUser(db, t.helper)]);
    expect(json).not.toMatch(/@test\.invalid/);
    expect(json).not.toMatch(/authorId|helperId/);
  });

  it("ungültige Emotion oder Intensität wird abgelehnt", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await expect(createQuestion(db, t.asker, { ...base, title: "Gültiger Titel", topicId: t.topicId, emotion: "wütend" })).rejects.toThrow(/fühlst/);
    await expect(createQuestion(db, t.asker, { ...base, title: "Gültiger Titel", topicId: t.topicId, intensity: 7 })).rejects.toThrow(/stark/);
  });
});

describe("Demo-Vögel", () => {
  it("Beispiel-Person antwortet nach Plan und schließt die Frage mit Punkten", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await loadSampleContent(db);
    const [q] = await db.select().from(schema.questions).where(eq(schema.questions.sampleKey, "urlaub"));
    const script = SAMPLE_SCRIPTS.urlaub;
    const due = () => db.update(schema.chats).set({ demoDueAt: new Date(Date.now() - 1000) });

    const a = await startChat(db, q.id, t.helper, "Im Portal unter Abwesenheiten.");
    let chat = await getChat(db, a.chatId, t.helper);
    expect(chat!.chat.typing).toBe(true);
    expect(chat!.messages).toHaveLength(1); // Antwort ist geplant, aber noch nicht sichtbar
    await due(); await runDemoTick(db);
    chat = await getChat(db, a.chatId, t.helper);
    expect(chat!.messages.at(-1)!.body).toBe(script[0]);

    await sendMessage(db, a.chatId, t.helper, "Die Freigabe läuft automatisch.");
    await due(); await runDemoTick(db);
    chat = await getChat(db, a.chatId, t.helper);
    expect(chat!.messages.at(-1)!.body).toBe(script[1]);
    expect(chat!.question.solved).toBe(true);
    expect(chat!.chat.celebrate).toBe(true);
    expect(await pointsOf(db, t.helper)).toBe(10);
  });
});

describe("Private Anfragen", () => {
  it("schlägt Helfende vor und schützt die Frage vor anderen", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await setHelperTopics(db, t.helper, [t.topicId]);
    const experts = await suggestExperts(db, t.topicId, t.asker);
    expect(experts.map((e) => e.id)).toEqual([t.helper]);

    const qid = await createQuestion(db, t.asker, { ...base, title: "Private Frage hier", topicId: t.topicId, visibility: "private", recipientIds: [t.helper] });
    expect(await listBoard(db, {})).toHaveLength(0);
    expect((await listChatsForUser(db, t.helper)).requests.map((q) => q.id)).toEqual([qid]);
    expect(await countUnread(db, t.helper)).toBe(1);
    expect(await getQuestion(db, qid, t.other)).toBeNull();
    await expect(startChat(db, qid, t.other, "Ich schleiche mich rein")).rejects.toThrow(/keinen Zugriff/);
    await startChat(db, qid, t.helper, "Gern, so geht's …");
    expect((await listChatsForUser(db, t.helper)).requests).toHaveLength(0);
  });

  it("private Frage ohne Empfänger:in wird abgelehnt", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await expect(createQuestion(db, t.asker, { ...base, title: "Private Frage hier", topicId: t.topicId, visibility: "private", recipientIds: [] })).rejects.toThrow(/mindestens eine Person/);
  });
});

describe("HR-Auswertung und Beispielinhalte", () => {
  it("zählt Emotionen pro Thema ab der ersten Frage, ohne Beispielinhalte", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await loadSampleContent(db);
    await createQuestion(db, t.asker, { ...base, title: "Echte Frage eins", topicId: t.topicId, emotion: "gestresst", intensity: 3 });
    const stats = await topicStats(db, 30);
    expect(stats.totalQuestions).toBe(1);
    const topic = stats.topics.find((s) => s.topicId === t.topicId)!;
    expect(topic.emotions.gestresst).toBe(1);
    expect(topic.avgIntensity).toBe(3);
    expect(JSON.stringify(stats)).not.toMatch(/Echte Frage/);

    expect((await listBoard(db, {})).length).toBeGreaterThan(1);
    expect((await listAccounts(db)).some((a) => a.email.endsWith("@beispiel.invalid"))).toBe(false);
    await removeSampleContent(db);
    expect((await listBoard(db, {})).map((q) => q.title)).toEqual(["Echte Frage eins"]);
  });
});

describe("Awards Board", () => {
  it("sortiert nach Abzeichen, bei Gleichstand nach Punkten, und verrät keine E-Mails", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await awardBadge(db, t.helper, "erste-hilfe");
    await awardBadge(db, t.helper, "hilfreich-1");
    await awardBadge(db, t.other, "erste-hilfe");
    await awardBadge(db, t.asker, "mutige-frage");
    await db.update(schema.users).set({ points: 7 }).where(eq(schema.users.id, t.asker));

    const board = await getLeaderboard(db, t.other, 2);
    expect(board.top.map((r) => [r.rank, r.badgeCount])).toEqual([[1, 2], [2, 1]]);
    expect(board.top[1].points).toBe(7); // asker vor other dank mehr Punkten
    expect(board.me).toMatchObject({ rank: 3, isMe: true });
    expect(JSON.stringify(board)).not.toMatch(/@test\.invalid|"id"/);

    await loadSampleContent(db);
    expect((await getLeaderboard(db, t.other)).top.some((r) => r.isSample)).toBe(true);
  });
});
