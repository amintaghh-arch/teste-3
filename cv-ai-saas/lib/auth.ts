import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { readDB } from "./db";
import { User } from "./types";

const JWT_SECRET = process.env.JWT_SECRET || "dev-only-secret-change-me";
const COOKIE_NAME = "cvboost_session";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "30d" });
}

export function setSessionCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSessionCookie() {
  cookies().set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
}

export function getCurrentUser(): User | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string };
    const db = readDB();
    return db.users.find((u) => u.id === decoded.sub) ?? null;
  } catch {
    return null;
  }
}

// Free plan starter grant, per the spec: 5 free credits on signup.
export const SIGNUP_BONUS_CREDITS = 5;

// Credit cost per AI action, per the spec.
export const CREDIT_COSTS = {
  analyse: 1,
  optimisation: 1,
  lettre: 1,
  comparaison: 1,
} as const;

// Simulated credit packs, per the spec.
export const CREDIT_PACKS = [
  { id: "pack-5", priceEUR: 5, credits: 20 },
  { id: "pack-10", priceEUR: 10, credits: 50 },
] as const;
