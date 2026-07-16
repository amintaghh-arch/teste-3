import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { CREDIT_PACKS } from "@/lib/auth";
import { grantCredits } from "@/lib/credits";

// IMPORTANT: this endpoint never touches a real payment provider.
// No card data is ever persisted - the frontend "payment" form is a
// pure UI simulation. This route just trusts the packId and credits
// the account, exactly as requested for the demo/training build.
export async function POST(req: NextRequest) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  const { packId } = await req.json();
  const pack = CREDIT_PACKS.find((p) => p.id === packId);
  if (!pack) return NextResponse.json({ error: "Pack invalide." }, { status: 400 });

  grantCredits(user.id, pack.credits, `Achat simule - pack ${pack.priceEUR}EUR`);

  return NextResponse.json({ ok: true, creditsAdded: pack.credits });
}
