import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";

export async function GET() {
  const user = getCurrentUser();
  if (!user || !user.isAdmin) {
    return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
  }

  const db = readDB();
  const premiumCount = db.users.filter((u) => u.plan === "premium").length;

  return NextResponse.json({
    users: db.users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      plan: u.plan,
      credits: u.credits,
      createdAt: u.createdAt,
    })),
    stats: {
      totalUsers: db.users.length,
      premiumUsers: premiumCount,
      freeUsers: db.users.length - premiumCount,
      totalCVs: db.cvs.length,
      totalAnalyses: db.analyses.length,
      totalOptimizations: db.optimizations.length,
      totalCoverLetters: db.coverLetters.length,
      totalComparisons: db.jobComparisons.length,
    },
  });
}
