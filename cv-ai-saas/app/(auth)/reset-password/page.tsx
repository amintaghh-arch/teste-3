"use client";

import { useState } from "react";
import AuthCard from "@/components/ui/AuthCard";

export default function ResetPasswordPage() {
  const [step, setStep] = useState<"request" | "confirm" | "done">("request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [devToken, setDevToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "request", email }),
    });
    const data = await res.json();
    setLoading(false);
    setDevToken(data.devToken || null);
    setStep("confirm");
  }

  async function confirmReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "confirm", email, token, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Erreur.");
      return;
    }
    setStep("done");
  }

  if (step === "done") {
    return (
      <AuthCard title="Mot de passe mis a jour" subtitle="Vous pouvez maintenant vous connecter.">
        <a href="/login" className="block text-center bg-signal text-white rounded-lg py-2.5 font-medium">
          Aller a la connexion
        </a>
      </AuthCard>
    );
  }

  if (step === "confirm") {
    return (
      <AuthCard title="Choisir un nouveau mot de passe" subtitle="Entrez le code recu et votre nouveau mot de passe.">
        {devToken && (
          <p className="text-xs font-mono bg-surface2 border border-line rounded-lg p-3 mb-4 break-all">
            Mode demo (pas d'envoi d'email reel) - code : {devToken}
          </p>
        )}
        <form onSubmit={confirmReset} className="space-y-4">
          <div>
            <label className="text-sm text-muted block mb-1.5">Code de reinitialisation</label>
            <input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1.5">Nouveau mot de passe</label>
            <input
              required
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            />
          </div>
          {error && <p className="text-signal text-sm">{error}</p>}
          <button disabled={loading} className="w-full bg-signal text-white rounded-lg py-2.5 font-medium disabled:opacity-60 focus-ring">
            {loading ? "Validation..." : "Valider"}
          </button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Mot de passe oublie" subtitle="Entrez votre email pour recevoir un code de reinitialisation.">
      <form onSubmit={requestReset} className="space-y-4">
        <div>
          <label className="text-sm text-muted block mb-1.5">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            placeholder="vous@exemple.com"
          />
        </div>
        <button disabled={loading} className="w-full bg-signal text-white rounded-lg py-2.5 font-medium disabled:opacity-60 focus-ring">
          {loading ? "Envoi..." : "Envoyer le code"}
        </button>
      </form>
    </AuthCard>
  );
}
