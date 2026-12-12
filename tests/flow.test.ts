import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as schema from "@/db/schema";
import { testDb, setupTeam } from "./helpers";
import { authenticate, createFirstOperator, createInvite, createResetLink, registerWithInvite, resetPassword } from "@/lib/services/accounts";
import { addAnswer, createQuestion, getThread, listBoard, markHelpful, suggestExperts, listRequestsForMe } from "@/lib/services/questions";
import { setHelperTopics } from "@/lib/services/topics";
import { getProfile } from "@/lib/services/badges";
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

describe("Kernablauf: Frage → Antwort → hilfreich", () => {
  it("vergibt Punkte und Abzeichen, löst die Frage", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Wie lege ich eine Aufgabe an?", topicId: t.topicId });
    expect((await listBoard(db, {})).map((q) => q.id)).toContain(qid);

    await addAnswer(db, qid, t.helper, "Über den Button Aufgabe.");
    await addAnswer(db, qid, t.helper, "Und dann speichern.");
    const thread = await getThread(db, qid, t.asker);
    expect(thread!.messages).toHaveLength(2);
    await markHelpful(db, thread!.messages[0].id, t.asker);

    const [helper] = await db.select().from(schema.users).where(eq(schema.users.id, t.helper));
    expect(helper.points).toBe(12); // 2 für die erste Antwort + 10 für hilfreich
    const profile = await getProfile(db, helper.nickname);
    expect(profile!.badges.map((b) => b.badge)).toEqual(expect.arrayContaining(["erste-hilfe", "hilfreich-1"]));
    expect((await getThread(db, qid, t.asker))!.question.solved).toBe(true);
  });

  it("nur die fragende Person darf als hilfreich markieren", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Frage zum Testen", topicId: t.topicId });
    await addAnswer(db, qid, t.helper, "Antwort");
    const { messages } = (await getThread(db, qid, t.asker))!;
    await expect(markHelpful(db, messages[0].id, t.other)).rejects.toThrow(/Nur die fragende Person/);
  });

  it("Thread verrät nie die E-Mail oder Konto-IDs", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    const qid = await createQuestion(db, t.asker, { ...base, title: "Frage zum Testen", topicId: t.topicId });
    await addAnswer(db, qid, t.helper, "Antwort");
    const json = JSON.stringify(await getThread(db, qid, t.other));
    expect(json).not.toMatch(/@test\.invalid/);
    expect(json).not.toMatch(/authorId/);
  });

  it("ungültige Emotion oder Intensität wird abgelehnt", async () => {
    const db = await testDb();
    const t = await setupTeam(db);
    await expect(createQuestion(db, t.asker, { ...base, title: "Gültiger Titel", topicId: t.topicId, emotion: "wütend" })).rejects.toThrow(/fühlst/);
    await expect(createQuestion(db, t.asker, { ...base, title: "Gültiger Titel", topicId: t.topicId, intensity: 7 })).rejects.toThrow(/stark/);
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
    expect((await listRequestsForMe(db, t.helper)).map((q) => q.id)).toEqual([qid]);
    expect(await getThread(db, qid, t.other)).toBeNull();
    await expect(addAnswer(db, qid, t.other, "Ich schleiche mich rein")).rejects.toThrow(/keinen Zugriff/);
    await addAnswer(db, qid, t.helper, "Gern, so geht's …");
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
