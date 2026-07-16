import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getCurrentUser } from "@/lib/auth";
import { updateDB, readDB } from "@/lib/db";
import { analyzeCV } from "@/lib/gemini";
import { consumeCredit, InsufficientCreditsError } from "@/lib/credits";

export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const { cvId } = await req.json();
  const db = readDB();
  const cv = db.cvs.find((c) => c.id === cvId && c.userId === user.id);
  if (!cv) return NextResponse.json({ error: "CV introuvable." }, { status: 404 });

  try {
    consumeCredit(user.id, "Analyse de CV");
  } catch (e) {
    if (e instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: "Credits insuffisants.", code: "NO_CREDITS" }, { status: 402 });
    }
    throw e;
  }

  try {
    const result = await analyzeCV(cv.rawText);
    const analysisId = uuid();
    const now = new Date().toISOString();

    updateDB((db) => {
      db.analyses.push({
        id: analysisId,
        cvId: cv.id,
        userId: user.id,
        score_total: result.score_total,
        ats_score: result.ats_score,
        scores: {
          mise_en_page: result.mise_en_page,
          lisibilite: result.lisibilite,
          impact: result.impact,
          experience: result.experience,
          competences: result.competences,
          mots_cles: result.mots_cles,
        },
        points_forts: result.points_forts,
        points_faibles: result.points_faibles,
        ameliorations: result.ameliorations,
        competences_manquantes: result.competences_manquantes,
        resume: result.resume,
        createdAt: now,
      });
    });

    return NextResponse.json({ ok: true, analysisId, result });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur lors de l'analyse IA." }, { status: 500 });
  }
}
