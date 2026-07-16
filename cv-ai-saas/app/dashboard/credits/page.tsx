"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PaymentForm from "@/components/dashboard/PaymentForm";

const PACKS = [
  { id: "pack-5", priceEUR: 5, credits: 20 },
  { id: "pack-10", priceEUR: 10, credits: 50 },
];

export default function CreditsPage() {
  const router = useRouter();
  const [activeModal, setActiveModal] = useState<{ kind: "pack"; packId: string } | { kind: "premium" } | null>(null);

  async function confirmPackPurchase(packId: string) {
    await fetch("/api/credits/purchase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packId }),
    });
    router.refresh();
  }

  async function confirmPremiumUpgrade() {
    await fetch("/api/subscription/upgrade", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="max-w-2xl space-y-10">
      <div>
        <h1 className="font-display text-3xl mb-2">Credits & Premium</h1>
        <p className="text-muted text-sm">Rechargez des credits ponctuels, ou passez Premium pour un usage illimite.</p>
      </div>

      <section>
        <h2 className="font-medium text-lg mb-4">Packs de credits</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {PACKS.map((p) => (
            <div key={p.id} className="bg-surface border border-line rounded-xl p-6">
              <p className="font-display text-2xl mb-1">{p.priceEUR}€</p>
              <p className="text-muted text-sm mb-4">{p.credits} credits</p>
              <button
                onClick={() => setActiveModal({ kind: "pack", packId: p.id })}
                className="w-full border border-line rounded-full py-2 text-sm font-medium hover:border-signal transition-colors"
              >
                Acheter
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-medium text-lg mb-4">Premium</h2>
        <div className="border-2 border-signal rounded-xl p-6">
          <p className="font-medium mb-1">Analyses, optimisations et lettres illimitees</p>
          <p className="text-muted text-sm mb-4">Comparaison illimitee avec les offres d'emploi, historique complet, export illimite.</p>
          <button
            onClick={() => setActiveModal({ kind: "premium" })}
            className="bg-signal text-white rounded-full px-5 py-2.5 font-medium hover:bg-signal/90 transition-colors"
          >
            Passer Premium
          </button>
        </div>
      </section>

      {activeModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-50">
          <div className="bg-surface border border-line rounded-xl p-6 w-full max-w-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">
                {activeModal.kind === "premium" ? "Passer Premium" : "Acheter des credits"}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-muted hover:text-[#E7E9EE] text-xl leading-none">×</button>
            </div>
            {activeModal.kind === "premium" ? (
              <PaymentForm label="Abonnement Premium" amountLabel="Premium" onConfirm={confirmPremiumUpgrade} />
            ) : (
              <PaymentForm
                label="Achat de credits"
                amountLabel={`${PACKS.find((p) => p.id === activeModal.packId)?.priceEUR}€`}
                onConfirm={() => confirmPackPurchase(activeModal.packId)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
