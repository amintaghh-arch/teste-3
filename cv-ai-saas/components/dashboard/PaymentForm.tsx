"use client";

import { useState } from "react";

export default function PaymentForm({
  label,
  amountLabel,
  onConfirm,
}: {
  label: string;
  amountLabel: string;
  onConfirm: () => Promise<void>;
}) {
  const [cardNumber, setCardNumber] = useState("");
  const [holder, setHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "success">("idle");

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setStatus("processing");
    // Purely cosmetic delay to simulate a payment being processed.
    await new Promise((r) => setTimeout(r, 1400));
    await onConfirm();
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="text-center py-6">
        <div className="w-12 h-12 rounded-full bg-confirm/20 text-confirm flex items-center justify-center mx-auto mb-3 text-2xl">✓</div>
        <p className="font-medium">Paiement simule reussi</p>
        <p className="text-xs text-muted mt-1">{label} - {amountLabel}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <p className="text-xs font-mono text-muted bg-surface2 border border-line rounded-lg p-3">
        Simulation uniquement - aucune vraie transaction, aucune donnee bancaire enregistree.
      </p>
      <div>
        <label className="text-sm text-muted block mb-1.5">Numero de carte</label>
        <input
          required
          value={cardNumber}
          onChange={(e) => setCardNumber(e.target.value)}
          maxLength={19}
          placeholder="4242 4242 4242 4242"
          className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring font-mono"
        />
      </div>
      <div>
        <label className="text-sm text-muted block mb-1.5">Nom du titulaire</label>
        <input
          required
          value={holder}
          onChange={(e) => setHolder(e.target.value)}
          placeholder="Jeanne Dupont"
          className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring"
        />
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="text-sm text-muted block mb-1.5">Expiration</label>
          <input
            required
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            placeholder="MM/AA"
            maxLength={5}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring font-mono"
          />
        </div>
        <div className="flex-1">
          <label className="text-sm text-muted block mb-1.5">CVV</label>
          <input
            required
            value={cvv}
            onChange={(e) => setCvv(e.target.value)}
            placeholder="123"
            maxLength={4}
            className="w-full bg-surface2 border border-line rounded-lg px-3 py-2.5 focus-ring font-mono"
          />
        </div>
      </div>
      <button
        disabled={status === "processing"}
        className="w-full bg-signal text-white rounded-lg py-2.5 font-medium hover:bg-signal/90 disabled:opacity-60 focus-ring"
      >
        {status === "processing" ? "Traitement en cours..." : `Payer ${amountLabel}`}
      </button>
    </form>
  );
}
