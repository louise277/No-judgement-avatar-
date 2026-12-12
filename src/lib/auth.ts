import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { newToken } from "@/lib/passwords";
import { and, eq, gt } from "drizzle-orm";
import { getDb, schema } from "@/db";

const COOKIE = "nja_session";
const SESSION_DAYS = 30;

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startSession(userId: number) {
  const db = await getDb();
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(schema.sessions).values({ tokenHash: hashToken(token), userId, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", expires: expiresAt, path: "/",
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, hashToken(token)));
  }
  jar.delete(COOKIE);
}

/** Das, was der Rest der App über das eingeloggte Konto wissen darf (keine E-Mail, kein Hash). */
export type CurrentUser = {
  id: number;
  nickname: string;
  avatar: typeof schema.users.$inferSelect.avatar;
  isOperator: boolean;
  isHr: boolean;
  points: number;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      id: schema.users.id, nickname: schema.users.nickname, avatar: schema.users.avatar,
      isOperator: schema.users.isOperator, isHr: schema.users.isHr, points: schema.users.points,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.tokenHash, hashToken(token)), gt(schema.sessions.expiresAt, new Date())));
  return row ?? null;
}

/** Für Seiten und Aktionen der App: ohne Login → Anmeldung, ohne Avatar → Baukasten. */
export async function requireUser(opts: { allowNoAvatar?: boolean } = {}): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.avatar && !opts.allowNoAvatar) redirect("/avatar");
  return user;
}

export async function requireHr() {
  const user = await requireUser();
  if (!user.isHr && !user.isOperator) redirect("/start");
  return user;
}

export async function requireOperator() {
  const user = await requireUser();
  if (!user.isOperator) redirect("/start");
  return user;
}
