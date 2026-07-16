export type Plan = "free" | "premium";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  plan: Plan;
  credits: number;
  isAdmin: boolean;
  createdAt: string;
  resetToken?: string;
  resetTokenExpiresAt?: string;
}

export interface CVDocument {
  id: string;
  userId: string;
  title: string;
  rawText: string;
  extracted: ExtractedCV;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedCV {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  experiences: string[];
  etudes: string[];
  competences: string[];
  langues: string[];
  certifications: string[];
  projets: string[];
}

export interface AnalysisResult {
  id: string;
  cvId: string;
  userId: string;
  score_total: number;
  ats_score: number;
  scores: {
    mise_en_page: number;
    lisibilite: number;
    impact: number;
    experience: number;
    competences: number;
    mots_cles: number;
  };
  points_forts: string[];
  points_faibles: string[];
  ameliorations: string[];
  competences_manquantes: string[];
  resume: string;
  createdAt: string;
}

export interface OptimizationResult {
  id: string;
  cvId: string;
  userId: string;
  version_amelioree: string;
  changements_effectues: string[];
  explications: string[];
  createdAt: string;
}

export interface JobComparisonResult {
  id: string;
  cvId: string;
  userId: string;
  offre: string;
  score_compatibilite: number;
  competences_manquantes: string[];
  modifications_proposees: string[];
  createdAt: string;
}

export interface CoverLetter {
  id: string;
  userId: string;
  cvId: string;
  entreprise: string;
  poste: string;
  ton: string;
  contenu: string;
  createdAt: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  type: "achat" | "consommation" | "bonus_inscription";
  amount: number;
  reason: string;
  createdAt: string;
}

export interface DBShape {
  users: User[];
  cvs: CVDocument[];
  analyses: AnalysisResult[];
  optimizations: OptimizationResult[];
  jobComparisons: JobComparisonResult[];
  coverLetters: CoverLetter[];
  creditTransactions: CreditTransaction[];
}
