import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";
import CVWorkspace from "@/components/dashboard/CVWorkspace";

export default function CVDetailPage({ params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) redirect("/login");

  const db = readDB();
  const cv = db.cvs.find((c) => c.id === params.id && c.userId === user.id);
  if (!cv) notFound();

  const latestAnalysis =
    db.analyses.filter((a) => a.cvId === cv.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  const latestOptimization =
    db.optimizations.filter((o) => o.cvId === cv.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  const latestComparison =
    db.jobComparisons.filter((j) => j.cvId === cv.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;

  return (
    <CVWorkspace
      cv={cv}
      initialAnalysis={latestAnalysis}
      initialOptimization={latestOptimization}
      initialComparison={latestComparison}
    />
  );
}
