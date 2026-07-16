import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getCurrentUser } from "@/lib/auth";
import { updateDB, readDB } from "@/lib/db";
import { generateCoverLetter } from "@/lib/gemini";
import { consumeCredit, InsufficientCreditsError } from "@/lib/credits";

export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const { cvId, entreprise, poste, ton } = await req.json();
  if (!entreprise || !poste) {
    return NextResponse.json({ error: "Entreprise et poste sont requis." }, { status: 400 });
  }

  const db = readDB();
  const cv = db.cvs.find((c) => c.id === cvId && c.userId === user.id);
  if (!cv) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });

  try {
    consumeCredit(user.id, "Generation de lettre de motivation");
  } catch (e) {
    if (e instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: "Credits insuffisants.", code: "NO_CREDITS" }, { status: 402 });
    }
    throw e;
  }

  try {
    const result = await generateCoverLetter(cv.rawText, entreprise, poste, ton || "professionnel");
    const id = uuid();
    const now = new Date().toISOString();

    updateDB((db) => {
      db.coverLetters.push({
        id,
        cvId: cv.id,
        userId: user.id,
        entreprise,
        poste,
        ton: ton || "professionnel",
        contenu: result.contenu,
        createdAt: now,
      });
    });

    return NextResponse.json({ ok: true, letterId: id, contenu: result.contenu });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur lors de la generation de la lettre." }, { status: 500 });
  }
}
