import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";

export default function DashboardHomePage() {
  const user = getCurrentUser()!;
  const db = readDB();
  const myCVs = db.cvs.filter((c) => c.userId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const myAnalyses = db.analyses
    .filter((a) => a.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl mb-1">Bonjour, {user.name.split(" ")[0]}</h1>
          <p className="text-muted text-sm">
            {user.plan === "premium" ? "Plan Premium - analyses illimitees" : `Plan Gratuit - ${user.credits} credit${user.credits > 1 ? "s" : ""} restant${user.credits > 1 ? "s" : ""}`}
          </p>
        </div>
        <Link href="/dashboard/new-cv" className="bg-signal text-white px-5 py-2.5 rounded-full font-medium hover:bg-signal/90 transition-colors focus-ring">
          Creer un nouveau CV
        </Link>
      </div>

      <section>
        <h2 className="font-medium text-lg mb-4">Vos CV enregistres</h2>
        {myCVs.length === 0 ? (
          <div className="border border-dashed border-line rounded-xl p-10 text-center text-muted">
            Aucun CV pour le moment. <Link href="/dashboard/new-cv" className="text-signal underline">Creez-en un</Link> pour commencer.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myCVs.map((cv) => (
              <Link
                key={cv.id}
                href={`/dashboard/cv/${cv.id}`}
                className="bg-surface border border-line rounded-xl p-5 hover:border-signal/50 transition-colors block"
              >
                <p className="font-medium truncate mb-1">{cv.title}</p>
                <p className="text-xs text-muted font-mono">
                  Mis a jour le {new Date(cv.updatedAt).toLocaleDateString("fr-FR")}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-medium text-lg mb-4">Historique des analyses</h2>
        {myAnalyses.length === 0 ? (
          <p className="text-muted text-sm">Aucune analyse effectuee pour l'instant.</p>
        ) : (
          <div className="divide-y divide-line border-t border-b border-line">
            {myAnalyses.map((a) => {
              const cv = myCVs.find((c) => c.id === a.cvId);
              return (
                <Link key={a.id} href={`/dashboard/cv/${a.cvId}`} className="flex items-center justify-between py-4 hover:bg-surface transition-colors px-2 -mx-2 rounded">
                  <div>
                    <p className="text-sm font-medium">{cv?.title ?? "CV supprime"}</p>
                    <p className="text-xs text-muted font-mono">{new Date(a.createdAt).toLocaleString("fr-FR")}</p>
                  </div>
                  <span className="font-mono text-signal font-medium">{a.score_total}/100</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
