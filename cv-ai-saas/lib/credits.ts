import { v4 as uuid } from "uuid";
import { updateDB } from "./db";

export class InsufficientCreditsError extends Error {
  constructor() {
    super("Credits insuffisants");
    this.name = "InsufficientCreditsError";
  }
}

// Atomically checks and deducts a credit for a paid AI action.
// Premium users still consume credits in this MVP model, matching the
// spec ("chaque action IA consomme des credits"); swap this for an
// unlimited-usage bypass if you want premium = truly unlimited.
export function consumeCredit(userId: string, reason: string): void {
  updateDB((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new Error("Utilisateur introuvable");
    if (user.credits <= 0) throw new InsufficientCreditsError();
    user.credits -= 1;
    db.creditTransactions.push({
      id: uuid(),
      userId,
      type: "consommation",
      amount: -1,
      reason,
      createdAt: new Date().toISOString(),
    });
  });
}

export function grantCredits(userId: string, amount: number, reason: string, type: "achat" | "bonus_inscription" = "achat"): void {
  updateDB((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new Error("Utilisateur introuvable");
    user.credits += amount;
    db.creditTransactions.push({
      id: uuid(),
      userId,
      type,
      amount,
      reason,
      createdAt: new Date().toISOString(),
    });
  });
}
