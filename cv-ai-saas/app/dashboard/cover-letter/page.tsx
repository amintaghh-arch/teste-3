"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

const TONES = ["professionnel", "chaleureux", "direct", "creatif"];

export default function CoverLetterPage() {
  const params = useSearchParams();
  const cvId = params.get("cvId") || "";

  const [entreprise, setEntreprise] = useState("");
  const [poste, setPoste] = useState("");
  const [ton, setTon] = useState("professionnel");
  const [contenu, setContenu] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cvId) {
      setError("Ouvrez ce generateur depuis la page d'un CV precis.");
      return;
    }
    setError(null);
    setLoading(true);
    const res = await fetch("/api/cover-letter/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvId, entreprise, poste, ton }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.code === "NO_CREDITS" ? "Credits insuffisants." : data.error || "Erreur.");
      return;
    }
    setContenu(data.contenu);
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-3xl mb-2">Lettre de motivation</h1>
        <p className="text-muted text-sm">Generee a partir de votre CV, du poste vise et du ton souhaite.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 bg-surface border border-line rounded-xl p-6">
        <div>
          <label className="text-sm text-muted block mb-1.5">Entreprise</label>
          <input
            required
            value={entreprise}
            onChange={(e) => setEntreprise(e.target.value)}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            placeholder="Nom de l'entreprise"
          />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1.5">Poste vise</label>
          <input
            required
            value={poste}
            onChange={(e) => setPoste(e.target.value)}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            placeholder="Ex : Chef de projet marketing"
          />
        </div>
        <div>
          <label className="text-sm text-muted block mb-1.5">Ton souhaite</label>
          <div className="flex gap-2 flex-wrap">
            {TONES.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setTon(t)}
                className={`px-3 py-1.5 rounded-full text-sm capitalize transition-colors ${ton === t ? "bg-signal text-white" : "bg-surface2 border border-line text-muted"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-signal text-sm">{error}</p>}
        <button
          disabled={loading}
          className="bg-signal text-white px-5 py-2.5 rounded-full font-medium hover:bg-signal/90 disabled:opacity-60 focus-ring"
        >
          {loading ? "Generation..." : "Generer la lettre (1 credit)"}
        </button>
      </form>

      {contenu && (
        <div className="bg-paper text-ink rounded-xl p-6">
          <h3 className="font-medium mb-3">Votre lettre</h3>
          <pre className="text-sm whitespace-pre-wrap font-body leading-relaxed">{contenu}</pre>
        </div>
      )}
    </div>
  );
}
