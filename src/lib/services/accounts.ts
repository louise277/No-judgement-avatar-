import { and, count, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { hashPassword, newToken, verifyPassword } from "@/lib/passwords";
import { randomNickname, type AvatarConfig } from "@/lib/avatar";
import { DEFAULT_TOPICS } from "./topics";
import { UserError } from "./errors";

const INVITE_DAYS = 14;
const RESET_HOURS = 48;

function normalizeEmail(email: string) {
  const e = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new UserError("Bitte gib eine gültige E-Mail-Adresse ein.");
  return e;
}

function checkPassword(pw: string) {
  if (pw.length < 8) throw new UserError("Das Passwort braucht mindestens 8 Zeichen.");
}

async function uniqueNickname(db: Db) {
  for (let i = 0; i < 30; i++) {
    const name = randomNickname();
    const [hit] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.nickname, name));
    if (!hit) return name;
  }
  return `${randomNickname()} ${Math.floor(Math.random() * 900 + 100)}`;
}

export async function hasAnyUser(db: Db) {
  const [{ n }] = await db.select({ n: count() }).from(schema.users);
  return n > 0;
}

/** Legt das allererste Konto an (Betreiber:in) und die Startthemen. Nur möglich, solange es kein Konto gibt. */
export async function createFirstOperator(db: Db, input: { email: string; password: string }) {
  if (await hasAnyUser(db)) throw new UserError("Die Einrichtung ist bereits abgeschlossen.");
  checkPassword(input.password);
  const [user] = await db.insert(schema.users).values({
    email: normalizeEmail(input.email),
    passwordHash: await hashPassword(input.password),
    nickname: await uniqueNickname(db),
    isOperator: true,
    isHr: true,
  }).returning({ id: schema.users.id });
  await db.insert(schema.topics).values(DEFAULT_TOPICS).onConflictDoNothing();
  return user.id;
}

export async function createInvite(db: Db, opts: { grantHr: boolean }) {
  const token = newToken();
  await db.insert(schema.tokens).values({
    token, kind: "invite", grantHr: opts.grantHr, expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
  });
  return token;
}

async function findValidToken(db: Db, token: string, kind: "invite" | "reset") {
  const [row] = await db.select().from(schema.tokens).where(and(
    eq(schema.tokens.token, token), eq(schema.tokens.kind, kind),
    isNull(schema.tokens.usedAt), gt(schema.tokens.expiresAt, new Date()),
  ));
  return row ?? null;
}

export async function isInviteValid(db: Db, token: string) {
  return (await findValidToken(db, token, "invite")) !== null;
}

export async function registerWithInvite(db: Db, input: { token: string; email: string; password: string }) {
  const invite = await findValidToken(db, input.token, "invite");
  if (!invite) throw new UserError("Dieser Einladungslink ist ungültig oder abgelaufen. Bitte frag nach einem neuen.");
  const email = normalizeEmail(input.email);
  checkPassword(input.password);
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
  if (exists) throw new UserError("Mit dieser E-Mail gibt es schon ein Konto. Bitte melde dich an.");

  const [user] = await db.insert(schema.users).values({
    email, passwordHash: await hashPassword(input.password), nickname: await uniqueNickname(db), isHr: invite.grantHr,
  }).returning({ id: schema.users.id });
  await db.update(schema.tokens).set({ usedAt: new Date(), userId: user.id }).where(eq(schema.tokens.token, invite.token));
  return user.id;
}

export async function authenticate(db: Db, input: { email: string; password: string }) {
  const email = input.email.trim().toLowerCase();
  const [user] = await db.select({ id: schema.users.id, hash: schema.users.passwordHash })
    .from(schema.users).where(eq(schema.users.email, email));
  // Gleiche Meldung für unbekannte E-Mail und falsches Passwort: verrät nicht, wer ein Konto hat.
  if (!user || !(await verifyPassword(input.password, user.hash))) {
    throw new UserError("E-Mail oder Passwort stimmt nicht.");
  }
  return user.id;
}

export async function createResetLink(db: Db, userId: number) {
  const token = newToken();
  await db.insert(schema.tokens).values({
    token, kind: "reset", userId, expiresAt: new Date(Date.now() + RESET_HOURS * 3_600_000),
  });
  return token;
}

export async function resetPassword(db: Db, input: { token: string; password: string }) {
  const row = await findValidToken(db, input.token, "reset");
  if (!row?.userId) throw new UserError("Dieser Link ist ungültig oder abgelaufen.");
  checkPassword(input.password);
  await db.update(schema.users).set({ passwordHash: await hashPassword(input.password) }).where(eq(schema.users.id, row.userId));
  await db.update(schema.tokens).set({ usedAt: new Date() }).where(eq(schema.tokens.token, row.token));
  // Alle bestehenden Anmeldungen beenden.
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, row.userId));
  return row.userId;
}

export async function saveAvatar(db: Db, userId: number, avatar: AvatarConfig, rerollNickname: boolean) {
  const values: Partial<typeof schema.users.$inferInsert> = { avatar };
  if (rerollNickname) values.nickname = await uniqueNickname(db);
  await db.update(schema.users).set(values).where(eq(schema.users.id, userId));
}

export async function newNicknameFor(db: Db, userId: number) {
  const nickname = await uniqueNickname(db);
  await db.update(schema.users).set({ nickname }).where(eq(schema.users.id, userId));
  return nickname;
}
