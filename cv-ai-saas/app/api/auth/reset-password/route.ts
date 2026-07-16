import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { updateDB } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

// NOTE: this MVP has no email provider wired up. The "request" step
// generates a real, short-lived token and returns it in the JSON response
// so you can test the flow end to end locally. Wire up an email service
// (Resend, Postmark, SES...) and stop returning the token in production.

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (body.step === "request") {
    const { email } = body;
    const token = uuid();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString(); // 30 min

    const found = updateDB((db) => {
      const user = db.users.find((u) => u.email.toLowerCase() === email?.toLowerCase());
      if (!user) return false;
      user.resetToken = token;
      user.resetTokenExpiresAt = expiresAt;
      return true;
    });

    // Always return ok (even if email not found) to avoid leaking which emails exist.
    return NextResponse.json({ ok: true, devToken: found ? token : undefined });
  }

  if (body.step === "confirm") {
    const { email, token, newPassword } = body;
    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json({ error: "Mot de passe trop court (8 caracteres minimum)." }, { status: 400 });
    }
    const passwordHash = await hashPassword(newPassword);

    const result = updateDB((db) => {
      const user = db.users.find((u) => u.email.toLowerCase() === email?.toLowerCase());
      if (!user || user.resetToken !== token) return { error: "Lien invalide." };
      if (!user.resetTokenExpiresAt || new Date(user.resetTokenExpiresAt) < new Date()) {
        return { error: "Lien expire, demande un nouveau lien." };
      }
      user.passwordHash = passwordHash;
      user.resetToken = undefined;
      user.resetTokenExpiresAt = undefined;
      return { error: null };
    });

    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Etape invalide." }, { status: 400 });
}
