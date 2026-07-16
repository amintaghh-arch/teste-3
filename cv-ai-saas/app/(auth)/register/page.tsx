"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthCard from "@/components/ui/AuthCard";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Une erreur est survenue.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Creer un compte" subtitle="5 credits gratuits, sans carte bancaire.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-muted block mb-1.5">Nom</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            placeholder="Jeanne Dupont"
          />
        </div>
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
        <div>
          <label className="text-sm text-muted block mb-1.5">Mot de passe</label>
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
            placeholder="8 caracteres minimum"
          />
        </div>
        {error && <p className="text-signal text-sm">{error}</p>}
        <button
          disabled={loading}
          className="w-full bg-signal text-white rounded-lg py-2.5 font-medium hover:bg-signal/90 transition-colors disabled:opacity-60 focus-ring"
        >
          {loading ? "Creation..." : "Creer mon compte"}
        </button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        Deja un compte ? <Link href="/login" className="text-[#E7E9EE] underline">Se connecter</Link>
      </p>
    </AuthCard>
  );
}
