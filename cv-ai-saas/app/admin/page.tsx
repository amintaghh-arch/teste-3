import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";

export default function AdminPage() {
  const user = getCurrentUser();
  if (!user) redirect("/login");
  if (!user.isAdmin) redirect("/dashboard");

  const db = readDB();
  const premiumUsers = db.users.filter((u) => u.plan === "premium").length;

  const stats = [
    { label: "Utilisateurs", value: db.users.length },
    { label: "Premium", value: premiumUsers },
    { label: "Gratuit", value: db.users.length - premiumUsers },
    { label: "CV importes", value: db.cvs.length },
    { label: "Analyses", value: db.analyses.length },
    { label: "Optimisations", value: db.optimizations.length },
    { label: "Lettres generees", value: db.coverLetters.length },
    { label: "Comparaisons offres", value: db.jobComparisons.length },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="font-display text-lg">Administration</span>
          <a href="/dashboard" className="text-sm text-muted hover:text-[#E7E9EE]">Retour au tableau de bord</a>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
        <section>
          <h2 className="font-medium text-lg mb-4">Statistiques generales</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-surface border border-line rounded-xl p-5">
                <p className="text-xs uppercase tracking-wide text-muted mb-1">{s.label}</p>
                <p className="font-display text-2xl">{s.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-medium text-lg mb-4">Utilisateurs</h2>
          <div className="border border-line rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface text-muted text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">Nom</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Plan</th>
                  <th className="text-left px-4 py-3">Credits</th>
                  <th className="text-left px-4 py-3">Inscrit le</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {db.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3 text-muted">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${u.plan === "premium" ? "bg-signal/20 text-signal" : "bg-surface2 text-muted"}`}>
                        {u.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">{u.plan === "premium" ? "illimite" : u.credits}</td>
                    <td className="px-4 py-3 text-muted text-xs font-mono">{new Date(u.createdAt).toLocaleDateString("fr-FR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
