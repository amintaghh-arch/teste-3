import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getCurrentUser } from "@/lib/auth";
import { updateDB, readDB } from "@/lib/db";
import { optimizeCV } from "@/lib/gemini";
import { consumeCredit, InsufficientCreditsError } from "@/lib/credits";

export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const { cvId } = await req.json();
  const db = readDB();
  const cv = db.cvs.find((c) => c.id === cvId && c.userId === user.id);
  if (!cv) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });

  try {
    consumeCredit(user.id, "Optimisation de CV");
  } catch (e) {
    if (e instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: "Credits insuffisants.", code: "NO_CREDITS" }, { status: 402 });
    }
    throw e;
  }

  try {
    const result = await optimizeCV(cv.rawText);
    const id = uuid();
    const now = new Date().toISOString();

    updateDB((db) => {
      db.optimizations.push({
        id,
        cvId: cv.id,
        userId: user.id,
        version_amelioree: result.version_amelioree,
        changements_effectues: result.changements_effectues,
        explications: result.explications,
        createdAt: now,
      });
    });

    return NextResponse.json({ ok: true, optimizationId: id, result });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur lors de l'optimisation IA." }, { status: 500 });
  }
}
