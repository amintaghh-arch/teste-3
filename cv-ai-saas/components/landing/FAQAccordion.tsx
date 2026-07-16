"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    q: "Mes donnees de CV sont-elles envoyees a des tiers ?",
    a: "Votre CV est envoye uniquement au fournisseur d'IA configure (par defaut Gemini) pour l'analyse, via notre serveur. Il n'est jamais partage a d'autres tiers ni utilise pour entrainer des modeles.",
  },
  {
    q: "Le paiement est-il reel sur cette demonstration ?",
    a: "Non. Cette version est une simulation : aucune carte n'est debitee, aucune donnee bancaire n'est enregistree. C'est uniquement pour tester l'experience utilisateur.",
  },
  {
    q: "Quels formats de CV puis-je importer ?",
    a: "PDF, DOCX, ou simplement du texte colle directement dans l'interface.",
  },
  {
    q: "Combien d'analyses ai-je gratuitement ?",
    a: "Chaque inscription donne 5 credits gratuits. Chaque analyse, optimisation, comparaison ou lettre de motivation consomme 1 credit.",
  },
  {
    q: "Puis-je annuler mon abonnement Premium ?",
    a: "Oui, a tout moment depuis votre tableau de bord. Aucun engagement de duree.",
  },
];

export default function FAQAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="max-w-2xl mx-auto divide-y divide-line border-t border-b border-line">
      {FAQ_ITEMS.map((item, i) => (
        <div key={i}>
          <button
            className="w-full flex items-center justify-between py-5 text-left focus-ring"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span className="font-medium text-[#E7E9EE] pr-4">{item.q}</span>
            <span className="text-signal font-mono text-lg shrink-0">{open === i ? "-" : "+"}</span>
          </button>
          {open === i && (
            <p className="pb-5 text-muted leading-relaxed text-sm">{item.a}</p>
          )}
        </div>
      ))}
    </div>
  );
}
