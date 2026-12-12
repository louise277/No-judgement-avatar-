import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

export const hashPassword = (pw: string) => bcrypt.hash(pw, 11);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);
export const newToken = () => randomBytes(24).toString("base64url");
