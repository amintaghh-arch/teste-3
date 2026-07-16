"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewCVPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"file" | "paste">("file");
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "file" && !file) {
      setError("Choisissez un fichier PDF ou DOCX.");
      return;
    }
    if (mode === "paste" && pastedText.trim().length < 20) {
      setError("Collez un texte de CV plus complet.");
      return;
    }

    setLoading(true);
    const form = new FormData();
    if (mode === "file" && file) form.append("file", file);
    if (mode === "paste") form.append("text", pastedText);

    const res = await fetch("/api/cv/upload", { method: "POST", body: form });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Erreur lors de l'import.");
      return;
    }
    router.push(`/dashboard/cv/${data.cvId}`);
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl mb-2">Importer votre CV</h1>
      <p className="text-muted text-sm mb-8">PDF, DOCX, ou texte colle directement. L'IA extrait automatiquement vos informations.</p>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode("file")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${mode === "file" ? "bg-signal text-white" : "bg-surface border border-line text-muted"}`}
        >
          Importer un fichier
        </button>
        <button
          onClick={() => setMode("paste")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${mode === "paste" ? "bg-signal text-white" : "bg-surface border border-line text-muted"}`}
        >
          Coller du texte
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {mode === "file" ? (
          <div className="border-2 border-dashed border-line rounded-xl p-10 text-center">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-signal file:text-white file:font-medium"
            />
            <p className="text-xs text-muted mt-3">Formats acceptes : PDF, DOCX</p>
          </div>
        ) : (
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            rows={12}
            placeholder="Collez le contenu de votre CV ici..."
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring resize-y"
          />
        )}

        {error && <p className="text-signal text-sm">{error}</p>}

        <button
          disabled={loading}
          className="bg-signal text-white px-6 py-3 rounded-full font-medium hover:bg-signal/90 transition-colors disabled:opacity-60 focus-ring"
        >
          {loading ? "Analyse en cours..." : "Importer et extraire"}
        </button>
      </form>
    </div>
  );
}
