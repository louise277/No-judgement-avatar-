"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { endSession, requireOperator, requireUser, startSession } from "@/lib/auth";
import { parseAvatar } from "@/lib/avatar";
import { checkPrivacy, type PrivacyWarning } from "@/lib/privacy";
import * as accounts from "@/lib/services/accounts";
import * as qs from "@/lib/services/questions";
import * as chats from "@/lib/services/chats";
import * as admin from "@/lib/services/admin";
import * as topicsSvc from "@/lib/services/topics";
import { UserError } from "@/lib/services/errors";

export type FormState = { error?: string; warnings?: PrivacyWarning[]; message?: string; link?: string };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");
const num = (fd: FormData, key: string) => Number(fd.get(key));

/** Wandelt erwartbare Fehler in eine Meldung fürs Formular um; alles andere wird weitergeworfen. */
async function attempt(fn: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await fn()) ?? {};
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    throw e;
  }
}

// ---------- Konto ----------

export async function setupAction(_: FormState, fd: FormData): Promise<FormState> {
  const code = process.env.SETUP_CODE;
  if (!code) return { error: "Auf dem Server ist kein SETUP_CODE hinterlegt. Siehe README." };
  if (str(fd, "code") !== code) return { error: "Der Einrichtungscode stimmt nicht." };
  const result = await attempt(async () => {
    const db = await getDb();
    const id = await accounts.createFirstOperator(db, { email: str(fd, "email"), password: str(fd, "password") });
    await admin.loadSampleContent(db); // Demo-Inhalte sind nach der Einrichtung automatisch an.
    await startSession(id);
  });
  if (result.error) return result;
  redirect("/avatar");
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "password") !== str(fd, "password2")) return { error: "Die beiden Passwörter sind nicht gleich." };
  const result = await attempt(async () => {
    const id = await accounts.registerWithInvite(await getDb(), { token: str(fd, "token"), email: str(fd, "email"), password: str(fd, "password") });
    await startSession(id);
  });
  if (result.error) return result;
  redirect("/avatar");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const result = await attempt(async () => {
    const id = await accounts.authenticate(await getDb(), { email: str(fd, "email"), password: str(fd, "password") });
    await startSession(id);
  });
  if (result.error) return result;
  redirect("/start");
}

export async function resetAction(_: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "password") !== str(fd, "password2")) return { error: "Die beiden Passwörter sind nicht gleich." };
  const result = await attempt(async () => {
    const id = await accounts.resetPassword(await getDb(), { token: str(fd, "token"), password: str(fd, "password") });
    await startSession(id);
  });
  if (result.error) return result;
  redirect("/start");
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}

export async function saveAvatarAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser({ allowNoAvatar: true });
  const avatar = parseAvatar(Object.fromEntries(fd));
  if (!avatar) return { error: "Bitte wähle alle Bausteine aus." };
  await accounts.saveAvatar(await getDb(), user.id, avatar, false);
  revalidatePath("/", "layout");
  redirect(user.avatar ? "/profil" : "/start");
}

export async function newNicknameAction() {
  const user = await requireUser({ allowNoAvatar: true });
  await accounts.newNicknameFor(await getDb(), user.id);
  revalidatePath("/", "layout");
}

export async function saveHelperTopicsAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const ids = fd.getAll("topic").map(Number).filter(Number.isInteger);
  await topicsSvc.setHelperTopics(await getDb(), user.id, ids);
  revalidatePath("/", "layout");
  return { message: ids.length ? "Gespeichert! Du wirst jetzt für diese Themen vorgeschlagen." : "Gespeichert. Du wirst aktuell für kein Thema vorgeschlagen." };
}

// ---------- Fragen & Antworten ----------

export async function createQuestionAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const title = str(fd, "title");
  const body = str(fd, "body");
  // Schutzcheck: beim ersten Absenden warnen, mit "Trotzdem senden" bestätigt die Person bewusst.
  const warnings = checkPrivacy(`${title}\n${body}`);
  if (warnings.length && fd.get("confirmed") !== "1") return { warnings };

  let id = 0;
  const result = await attempt(async () => {
    id = await qs.createQuestion(await getDb(), user.id, {
      title, body, topicId: num(fd, "topicId"), emotion: str(fd, "emotion"), intensity: num(fd, "intensity"),
      visibility: str(fd, "visibility") === "private" ? "private" : "public",
      recipientIds: fd.getAll("recipient").map(Number).filter(Number.isInteger),
    });
  });
  if (result.error) return result;
  revalidatePath("/", "layout");
  redirect(`/fragen/${id}?feier=frage`);
}

export async function suggestExpertsAction(topicId: number) {
  const user = await requireUser();
  return qs.suggestExperts(await getDb(), topicId, user.id);
}

/** Erste Antwort auf eine Frage: startet einen Chat und öffnet ihn. */
export async function startChatAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  let chatId = 0;
  let isNew = false;
  const result = await attempt(async () => {
    ({ chatId, isNew } = await chats.startChat(await getDb(), num(fd, "questionId"), user.id, str(fd, "body")));
  });
  if (result.error) return result;
  revalidatePath("/", "layout");
  redirect(`/chats/${chatId}${isNew ? "?feier=antwort" : ""}`);
}

export async function sendMessageAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const chatId = num(fd, "chatId");
  const result = await attempt(async () => chats.sendMessage(await getDb(), chatId, user.id, str(fd, "body")));
  if (result.error) return result;
  revalidatePath("/", "layout");
  return { message: "sent" };
}

export async function releaseChatAction(fd: FormData) {
  const user = await requireUser();
  await attempt(async () => chats.releaseChat(await getDb(), num(fd, "chatId"), user.id));
  revalidatePath("/", "layout");
}

export async function closeQuestionAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const questionId = num(fd, "questionId");
  const solution = fd.get("solutionChatId") ? num(fd, "solutionChatId") : null;
  let points = 0;
  const result = await attempt(async () => {
    ({ totalPoints: points } = await chats.closeQuestion(await getDb(), questionId, user.id, solution));
  });
  if (result.error) return result;
  revalidatePath("/", "layout");
  const back = str(fd, "back") === "chat" && solution ? `/chats/${solution}` : `/fragen/${questionId}`;
  redirect(`${back}?feier=geloest&punkte=${points}`);
}

export async function reportAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const answerId = fd.get("answerId") ? num(fd, "answerId") : undefined;
  const questionId = fd.get("questionId") ? num(fd, "questionId") : undefined;
  const result = await attempt(async () => qs.reportContent(await getDb(), user.id, answerId ? { answerId } : { questionId }, str(fd, "reason")));
  return result.error ? result : { message: "Danke! Die Meldung ist anonym eingegangen." };
}

// ---------- Betreiber:in ----------

export async function createInviteAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireOperator();
  const token = await accounts.createInvite(await getDb(), { grantHr: fd.get("hr") === "1" });
  return { link: `/registrieren?einladung=${token}`, message: fd.get("hr") === "1" ? "HR-Einladung" : "Einladung" };
}

export async function createResetLinkAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireOperator();
  const token = await accounts.createResetLink(await getDb(), num(fd, "userId"));
  return { link: `/passwort-neu?token=${token}` };
}

export async function setHrAction(fd: FormData) {
  await requireOperator();
  await admin.setHr(await getDb(), num(fd, "userId"), fd.get("hr") === "1");
  revalidatePath("/admin");
}

export async function deleteAccountAction(fd: FormData) {
  const op = await requireOperator();
  await attempt(async () => admin.deleteAccount(await getDb(), num(fd, "userId"), op.id));
  revalidatePath("/admin");
}

export async function addTopicAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireOperator();
  const result = await attempt(async () => topicsSvc.addTopic(await getDb(), str(fd, "name"), str(fd, "icon")));
  revalidatePath("/", "layout");
  return result.error ? result : { message: "Thema hinzugefügt." };
}

export async function renameTopicAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireOperator();
  const result = await attempt(async () => topicsSvc.renameTopic(await getDb(), num(fd, "id"), str(fd, "name"), str(fd, "icon")));
  revalidatePath("/", "layout");
  return result.error ? result : { message: "Gespeichert." };
}

export async function resolveReportAction(fd: FormData) {
  await requireOperator();
  await admin.resolveReport(await getDb(), num(fd, "reportId"), fd.get("hide") === "1");
  revalidatePath("/", "layout");
}

export async function sampleContentAction(fd: FormData) {
  await requireOperator();
  const db = await getDb();
  if (fd.get("mode") === "load") await admin.loadSampleContent(db);
  else await admin.removeSampleContent(db);
  revalidatePath("/", "layout");
}
