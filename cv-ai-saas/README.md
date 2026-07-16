# CVBoost AI

SaaS de demonstration : creation, analyse et optimisation de CV par IA (Gemini). Next.js 14 (App Router) + TypeScript + Tailwind CSS.

Ce projet est un MVP fonctionnel complet, mais deux points sont volontairement simplifies pour rester deployable sans services externes :

- **Base de donnees** : un fichier JSON (`data/db.json`) sert de stockage. Remplace `lib/db.ts` par une vraie base (Postgres + Prisma, Supabase...) avant toute mise en production reelle - le fichier JSON ne supporte pas les acces concurrents a grande echelle.
- **Paiement** : entierement simule. Aucune connexion Stripe, aucune carte bancaire enregistree. Le formulaire de paiement est une interface uniquement visuelle.

## ⚠️ Important - a propos de ta cle API

Tu as colle une cle API en clair dans ta demande. Toute cle partagee dans une conversation doit etre consideree comme compromise : **regenere une nouvelle cle Gemini** dans Google AI Studio avant de deployer ce projet, puis utilise uniquement la nouvelle cle ci-dessous. Ne remets jamais une cle API en clair dans un chat, un commit Git, ou le code source.

## Installation

```bash
# 1. Installer les dependances
npm install

# 2. Copier le fichier d'environnement
cp .env.example .env.local
```

Ouvre `.env.local` et colle ta cle Gemini (nouvellement generee) :

```
GEMINI_API_KEY=colle_ta_nouvelle_cle_ici
JWT_SECRET=une-longue-chaine-aleatoire-differente-de-lexemple
```

Tu peux generer une cle Gemini ici : https://aistudio.google.com/app/apikey

```bash
# 3. Lancer le serveur de developpement
npm run dev
```

Le site est disponible sur http://localhost:3000

Le premier compte cree devient automatiquement administrateur (accessible sur `/admin`), pour te permettre de tester le panneau d'administration immediatement en local.

## Structure du projet

```
app/
  page.tsx                     Landing page
  (auth)/login, register, reset-password
  dashboard/                   Zone connectee (tableau de bord, CV, credits, lettre)
  admin/                       Panneau administrateur
  api/                         Toutes les routes serveur (auth, cv, credits, admin)
lib/
  gemini.ts                    Tous les appels a l'API Gemini (cote serveur uniquement)
  db.ts                        Couche de stockage (fichier JSON, a remplacer en prod)
  auth.ts                      Sessions, hachage des mots de passe, credits
  parse-file.ts                Extraction de texte depuis PDF/DOCX
data/db.json                  Donnees de demo (utilisateurs, CV, analyses...)
```

## Fonctionnement des credits

- 5 credits offerts a l'inscription
- 1 credit = 1 action IA (analyse, optimisation, comparaison a une offre, lettre de motivation)
- Packs simules : 5€ = 20 credits, 10€ = 50 credits
- Le plan Premium (simule) passe les credits en illimite

## Limitations connues (MVP)

- L'acceptation d'une optimisation remplace le CV entier par la version reecrite (pas de patch ligne par ligne).
- Le mot de passe oublie fonctionne sans envoi d'email reel : le code de reinitialisation est affiche directement a l'ecran en mode demo.
- Le stockage JSON n'est pas adapte a une charge de production ni a plusieurs instances serveur en parallele.

## Deploiement

Ce projet est un projet Next.js standard, deployable sur Vercel, Railway, ou tout hebergeur Node.js. Pense a definir `GEMINI_API_KEY` et `JWT_SECRET` dans les variables d'environnement de ton hebergeur (jamais dans le code).
