import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getCurrentUser } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import { extractTextFromFile } from "@/lib/parse-file";
import { extractCVData } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const contentType = req.headers.get("content-type") || "";
  let rawText = "";
  let title = "Mon CV";

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const pastedText = form.get("text") as string | null;

    if (file) {
      const buffer = Buffer.from(await file.arrayBuffer());
      rawText = await extractTextFromFile(buffer, file.type);
      title = file.name;
    } else if (pastedText) {
      rawText = pastedText;
    }
  } else {
    const body = await req.json();
    rawText = body.text || "";
    title = body.title || title;
  }

  if (!rawText || rawText.trim().length < 20) {
    return NextResponse.json({ error: "Contenu de CV vide ou trop court." }, { status: 400 });
  }

  try {
    const extracted = await extractCVData(rawText);
    const cvId = uuid();
    const now = new Date().toISOString();

    updateDB((db) => {
      db.cvs.push({
        id: cvId,
        userId: user.id,
        title,
        rawText,
        extracted,
        createdAt: now,
        updatedAt: now,
      });
    });

    return NextResponse.json({ ok: true, cvId, extracted });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur lors de l'extraction du CV. Verifie ta cle GEMINI_API_KEY." }, { status: 500 });
  }
}
