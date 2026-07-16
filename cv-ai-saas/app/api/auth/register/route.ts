import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { updateDB } from "@/lib/db";
import { hashPassword, createSessionToken, setSessionCookie, SIGNUP_BONUS_CREDITS } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password, name } = await req.json();

  if (!email || !password || !name) {
    return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Le mot de passe doit faire au moins 8 caracteres." }, { status: 400 });
  }

  try {
    const passwordHash = await hashPassword(password);
    const userId = uuid();

    const result = updateDB((db) => {
      const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return { error: "Un compte existe deja avec cet email." };
      }
      db.users.push({
        id: userId,
        email,
        passwordHash,
        name,
        plan: "free",
        credits: SIGNUP_BONUS_CREDITS,
        isAdmin: db.users.length === 0, // first account becomes admin, for local/demo convenience
        createdAt: new Date().toISOString(),
      });
      db.creditTransactions.push({
        id: uuid(),
        userId,
        type: "bonus_inscription",
        amount: SIGNUP_BONUS_CREDITS,
        reason: "Credits de bienvenue",
        createdAt: new Date().toISOString(),
      });
      return { error: null };
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const token = createSessionToken(userId);
    setSessionCookie(token);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Erreur serveur lors de l'inscription." }, { status: 500 });
  }
}
