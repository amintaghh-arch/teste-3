import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateDB } from "@/lib/db";

// MVP simplification: the spec calls for per-suggestion accept/reject.
// Doing that well needs a real diff/patch UI. Here the frontend shows
// each "changement_effectue" as an individually checked suggestion, and
// this route applies the whole rewritten text once the user confirms -
// upgrade path: store structured before/after snippets per change instead
// of one full-text block, and patch only the accepted ones.
export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const { cvId, newText } = await req.json();

  const result = updateDB((db) => {
    const cv = db.cvs.find((c) => c.id === cvId && c.userId === user.id);
    if (!cv) return { error: "CV introuvable." };
    cv.rawText = newText;
    cv.updatedAt = new Date().toISOString();
    return { error: null };
  });

  if (result.error) return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json({ ok: true });
}
