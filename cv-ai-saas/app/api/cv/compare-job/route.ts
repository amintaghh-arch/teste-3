import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getCurrentUser } from "@/lib/auth";
import { updateDB, readDB } from "@/lib/db";
import { compareToJob } from "@/lib/gemini";
import { consumeCredit, InsufficientCreditsError } from "@/lib/credits";

export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const { cvId, jobOffer } = await req.json();
  if (!jobOffer || jobOffer.trim().length < 20) {
    return NextResponse.json({ error: "Colle une offre d'emploi plus complete." }, { status: 400 });
  }

  const db = readDB();
  const cv = db.cvs.find((c) => c.id === cvId && c.userId === user.id);
  if (!cv) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });

  try {
    consumeCredit(user.id, "Comparaison avec une offre d'emploi");
  } catch (e) {
    if (e instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: "Credits insuffisants.", code: "NO_CREDITS" }, { status: 402 });
    }
    throw e;
  }

  try {
    const result = await compareToJob(cv.rawText, jobOffer);
    const id = uuid();
    const now = new Date().toISOString();

    updateDB((db) => {
      db.jobComparisons.push({
        id,
        cvId: cv.id,
        userId: user.id,
        offre: jobOffer,
        score_compatibilite: result.score_compatibilite,
        competences_manquantes: result.competences_manquantes,
        modifications_proposees: result.modifications_proposees,
        createdAt: now,
      });
    });

    return NextResponse.json({ ok: true, comparisonId: id, result });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur lors de la comparaison IA." }, { status: 500 });
  }
}
