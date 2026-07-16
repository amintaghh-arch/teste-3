import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateDB } from "@/lib/db";

// Simulated only: flips the user's plan to "premium" and tops up credits.
// No Stripe, no real charge, no card data stored anywhere.
export async function POST() {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifie." }, { status: 401 });

  updateDB((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (u) {
      u.plan = "premium";
      u.credits = 999999; // "illimite" in this MVP - treat as effectively unlimited
    }
  });

  return NextResponse.json({ ok: true });
}
