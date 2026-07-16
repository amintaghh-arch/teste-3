"use client";

import { useState } from "react";
import Link from "next/link";
import ScoreCard from "./ScoreCard";
import type {
  AnalysisResult,
  OptimizationResult,
  JobComparisonResult,
  CVDocument,
} from "@/lib/types";

type Tab = "analyse" | "optimisation" | "offre" | "lettre";

export default function CVWorkspace({
  cv,
  initialAnalysis,
  initialOptimization,
  initialComparison,
}: {
  cv: CVDocument;
  initialAnalysis: AnalysisResult | null;
  initialOptimization: OptimizationResult | null;
  initialComparison: JobComparisonResult | null;
}) {
  const [tab, setTab] = useState<Tab>("analyse");
  const [analysis, setAnalysis] = useState(initialAnalysis);
  const [optimization, setOptimization] = useState(initialOptimization);
  const [comparison, setComparison] = useState(initialComparison);
  const [rawText, setRawText] = useState(cv.rawText);
  const [jobOffer, setJobOffer] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<Set<number>>(new Set());

  async function call(url: string, body: any, onSuccess: (data: any) => void, key: string) {
    setError(null);
    setLoading(key);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(null);
    if (!res.ok) {
      if (data.code === "NO_CREDITS") {
        setError("Credits insuffisants. Rechargez depuis la page Credits.");
      } else {
        setError(data.error || "Une erreur est survenue.");
      }
      return;
    }
    onSuccess(data);
  }

  function runAnalysis() {
    call("/api/cv/analyze", { cvId: cv.id }, (data) => {
      setAnalysis({
        id: data.analysisId,
        cvId: cv.id,
        userId: "",
        score_total: data.result.score_total,
        ats_score: data.result.ats_score,
        scores: {
          mise_en_page: data.result.mise_en_page,
          lisibilite: data.result.lisibilite,
          impact: data.result.impact,
          experience: data.result.experience,
          competences: data.result.competences,
          mots_cles: data.result.mots_cles,
        },
        points_forts: data.result.points_forts,
        points_faibles: data.result.points_faibles,
        ameliorations: data.result.ameliorations,
        competences_manquantes: data.result.competences_manquantes,
        resume: data.result.resume,
        createdAt: new Date().toISOString(),
      });
    }, "analyse");
  }

  function runOptimization() {
    call("/api/cv/optimize", { cvId: cv.id }, (data) => {
      setAccepted(new Set());
      setOptimization({
        id: data.optimizationId,
        cvId: cv.id,
        userId: "",
        version_amelioree: data.result.version_amelioree,
        changements_effectues: data.result.changements_effectues,
        explications: data.result.explications,
        createdAt: new Date().toISOString(),
      });
    }, "optimisation");
  }

  function runComparison() {
    if (jobOffer.trim().length < 20) {
      setError("Colle une offre d'emploi plus complete.");
      return;
    }
    call("/api/cv/compare-job", { cvId: cv.id, jobOffer }, (data) => {
      setComparison({
        id: data.comparisonId,
        cvId: cv.id,
        userId: "",
        offre: jobOffer,
        score_compatibilite: data.result.score_compatibilite,
        competences_manquantes: data.result.competences_manquantes,
        modifications_proposees: data.result.modifications_proposees,
        createdAt: new Date().toISOString(),
      });
    }, "offre");
  }

  async function acceptOptimization() {
    if (!optimization) return;
    setLoading("accepter");
    const res = await fetch("/api/cv/optimize/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvId: cv.id, newText: optimization.version_amelioree }),
    });
    setLoading(null);
    if (res.ok) {
      setRawText(optimization.version_amelioree);
    }
  }

  function toggleAccept(i: number) {
    setAccepted((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl mb-1">{cv.title}</h1>
          <p className="text-muted text-xs font-mono">
            Mis a jour le {new Date(cv.updatedAt).toLocaleString("fr-FR")}
          </p>
        </div>
        <div className="flex gap-2">
          <a href={`/api/cv/export?cvId=${cv.id}&format=pdf`} className="text-sm border border-line rounded-full px-4 py-2 hover:border-signal transition-colors">
            Exporter PDF
          </a>
          <a href={`/api/cv/export?cvId=${cv.id}&format=docx`} className="text-sm border border-line rounded-full px-4 py-2 hover:border-signal transition-colors">
            Exporter DOCX
          </a>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap border-b border-line pb-4">
        {([
          ["analyse", "Analyse IA"],
          ["optimisation", "Optimisation"],
          ["offre", "Adapter a une offre"],
          ["lettre", "Lettre de motivation"],
        ] as [Tab, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${tab === key ? "bg-signal text-white" : "bg-surface border border-line text-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="text-signal text-sm">{error}</p>}

      {tab === "analyse" && (
        <div className="space-y-6">
          <button
            onClick={runAnalysis}
            disabled={loading === "analyse"}
            className="bg-signal text-white px-5 py-2.5 rounded-full font-medium hover:bg-signal/90 disabled:opacity-60 focus-ring"
          >
            {loading === "analyse" ? "Analyse en cours..." : analysis ? "Relancer l'analyse (1 credit)" : "Analyser mon CV (1 credit)"}
          </button>

          {analysis && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <ScoreCard label="Score global" value={analysis.score_total} />
                <ScoreCard label="Score ATS" value={analysis.ats_score} />
                <ScoreCard label="Mise en page" value={analysis.scores.mise_en_page} />
                <ScoreCard label="Lisibilite" value={analysis.scores.lisibilite} />
                <ScoreCard label="Impact" value={analysis.scores.impact} />
                <ScoreCard label="Experience" value={analysis.scores.experience} />
                <ScoreCard label="Competences" value={analysis.scores.competences} />
                <ScoreCard label="Mots-cles" value={analysis.scores.mots_cles} />
              </div>

              <div className="bg-surface border border-line rounded-xl p-6">
                <h3 className="font-medium mb-2">Resume</h3>
                <p className="text-sm text-muted leading-relaxed">{analysis.resume}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-surface border border-line rounded-xl p-5">
                  <h3 className="font-medium mb-3 text-confirm">Points forts</h3>
                  <ul className="text-sm text-muted space-y-1.5 list-disc list-inside">
                    {analysis.points_forts.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
                <div className="bg-surface border border-line rounded-xl p-5">
                  <h3 className="font-medium mb-3 text-signal">Points faibles</h3>
                  <ul className="text-sm text-muted space-y-1.5 list-disc list-inside">
                    {analysis.points_faibles.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              </div>

              <div className="bg-surface border border-line rounded-xl p-5">
                <h3 className="font-medium mb-3">Ameliorations suggerees</h3>
                <ul className="text-sm text-muted space-y-1.5 list-disc list-inside">
                  {analysis.ameliorations.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>

              {analysis.competences_manquantes.length > 0 && (
                <div className="bg-surface border border-line rounded-xl p-5">
                  <h3 className="font-medium mb-3">Competences manquantes</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.competences_manquantes.map((c, i) => (
                      <span key={i} className="text-xs font-mono border border-line rounded-full px-3 py-1 text-muted">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "optimisation" && (
        <div className="space-y-6">
          <button
            onClick={runOptimization}
            disabled={loading === "optimisation"}
            className="bg-signal text-white px-5 py-2.5 rounded-full font-medium hover:bg-signal/90 disabled:opacity-60 focus-ring"
          >
            {loading === "optimisation" ? "Reecriture en cours..." : "Optimiser mon CV (1 credit)"}
          </button>

          {optimization && (
            <div className="space-y-6">
              <div className="bg-surface border border-line rounded-xl p-5">
                <h3 className="font-medium mb-3">Changements proposes</h3>
                <ul className="text-sm space-y-2">
                  {optimization.changements_effectues.map((c, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={accepted.has(i)}
                        onChange={() => toggleAccept(i)}
                        className="mt-1"
                      />
                      <span className="text-muted">{c}</span>
                    </li>
                  ))}
                </ul>
                {optimization.explications.length > 0 && (
                  <>
                    <h4 className="font-medium mt-4 mb-2 text-sm">Explications</h4>
                    <ul className="text-xs text-muted space-y-1 list-disc list-inside">
                      {optimization.explications.map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  </>
                )}
              </div>

              <div className="bg-paper text-ink rounded-xl p-5">
                <h3 className="font-medium mb-3">Nouvelle version proposee</h3>
                <pre className="text-xs whitespace-pre-wrap font-body leading-relaxed max-h-96 overflow-y-auto">{optimization.version_amelioree}</pre>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={acceptOptimization}
                  disabled={loading === "accepter"}
                  className="bg-confirm text-ink px-5 py-2.5 rounded-full font-medium hover:opacity-90 disabled:opacity-60 focus-ring"
                >
                  {loading === "accepter" ? "Application..." : "Accepter cette version"}
                </button>
                <button
                  onClick={() => setOptimization(null)}
                  className="border border-line px-5 py-2.5 rounded-full font-medium text-muted hover:text-[#E7E9EE] focus-ring"
                >
                  Refuser
                </button>
              </div>
              <p className="text-xs text-muted">
                Note MVP : l'acceptation remplace le CV par la version entiere. Pour un choix ligne par ligne, coche les changements ci-dessus a titre indicatif avant de valider.
              </p>
            </div>
          )}
        </div>
      )}

      {tab === "offre" && (
        <div className="space-y-6">
          <textarea
            value={jobOffer}
            onChange={(e) => setJobOffer(e.target.value)}
            rows={8}
            placeholder="Collez ici le texte de l'offre d'emploi..."
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring resize-y"
          />
          <button
            onClick={runComparison}
            disabled={loading === "offre"}
            className="bg-signal text-white px-5 py-2.5 rounded-full font-medium hover:bg-signal/90 disabled:opacity-60 focus-ring"
          >
            {loading === "offre" ? "Comparaison en cours..." : "Comparer avec cette offre (1 credit)"}
          </button>

          {comparison && (
            <div className="space-y-6">
              <ScoreCard label="Compatibilite avec l'offre" value={comparison.score_compatibilite} />
              {comparison.competences_manquantes.length > 0 && (
                <div className="bg-surface border border-line rounded-xl p-5">
                  <h3 className="font-medium mb-3">Competences manquantes pour ce poste</h3>
                  <div className="flex flex-wrap gap-2">
                    {comparison.competences_manquantes.map((c, i) => (
                      <span key={i} className="text-xs font-mono border border-line rounded-full px-3 py-1 text-muted">{c}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="bg-surface border border-line rounded-xl p-5">
                <h3 className="font-medium mb-3">Modifications proposees</h3>
                <ul className="text-sm text-muted space-y-1.5 list-disc list-inside">
                  {comparison.modifications_proposees.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "lettre" && (
        <div className="bg-surface border border-line rounded-xl p-6">
          <p className="text-muted text-sm mb-4">
            Generez une lettre de motivation basee sur ce CV depuis la page dediee.
          </p>
          <Link
            href={`/dashboard/cover-letter?cvId=${cv.id}`}
            className="inline-block bg-signal text-white px-5 py-2.5 rounded-full font-medium hover:bg-signal/90 transition-colors"
          >
            Aller au generateur de lettre
          </Link>
        </div>
      )}
    </div>
  );
}
