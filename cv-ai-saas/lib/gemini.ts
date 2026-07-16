import { GoogleGenerativeAI } from "@google/generative-ai";
import { ExtractedCV } from "./types";

// SECURITY: this file only ever runs on the server (API routes / server
// components). GEMINI_API_KEY must never be exposed with a NEXT_PUBLIC_
// prefix, and this module must never be imported from a "use client" file.

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY manquante. Ajoute-la dans ton fichier .env.local (voir .env.example)."
    );
  }
  return new GoogleGenerativeAI(apiKey);
}

function getModel(jsonMode = true) {
  const genAI = getClient();
  return genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: jsonMode ? { responseMimeType: "application/json" } : undefined,
  });
}

async function callJSON<T>(prompt: string): Promise<T> {
  const model = getModel(true);
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as T;
}

export async function extractCVData(rawText: string): Promise<ExtractedCV> {
  const prompt = `Tu es un extracteur de donnees de CV. Analyse le texte de CV suivant et retourne UNIQUEMENT un objet JSON strict, sans aucun texte avant ou apres, avec exactement cette forme :
{
  "nom": "",
  "prenom": "",
  "email": "",
  "telephone": "",
  "experiences": [],
  "etudes": [],
  "competences": [],
  "langues": [],
  "certifications": [],
  "projets": []
}
Texte du CV :
"""
${rawText}
"""`;
  return callJSON<ExtractedCV>(prompt);
}

export interface AnalyzeCVResponse {
  score_total: number;
  ats_score: number;
  mise_en_page: number;
  lisibilite: number;
  impact: number;
  experience: number;
  competences: number;
  mots_cles: number;
  points_forts: string[];
  points_faibles: string[];
  ameliorations: string[];
  competences_manquantes: string[];
  resume: string;
}

export async function analyzeCV(rawText: string): Promise<AnalyzeCVResponse> {
  const prompt = `Tu es un expert en recrutement et en systemes ATS (Applicant Tracking System). Analyse le CV suivant et retourne UNIQUEMENT un objet JSON strict, sans aucun texte avant ou apres, avec exactement cette forme :
{
  "score_total": 0,
  "ats_score": 0,
  "mise_en_page": 0,
  "lisibilite": 0,
  "impact": 0,
  "experience": 0,
  "competences": 0,
  "mots_cles": 0,
  "points_forts": [],
  "points_faibles": [],
  "ameliorations": [],
  "competences_manquantes": [],
  "resume": ""
}
Toutes les notes sont sur 100. Sois precis, concret et actionnable dans les ameliorations.
CV :
"""
${rawText}
"""`;
  return callJSON<AnalyzeCVResponse>(prompt);
}

export interface OptimizeCVResponse {
  version_amelioree: string;
  changements_effectues: string[];
  explications: string[];
}

export async function optimizeCV(rawText: string): Promise<OptimizeCVResponse> {
  const prompt = `Tu es un redacteur professionnel de CV. Reecris le CV suivant en ameliorant le vocabulaire, en utilisant davantage de verbes d'action, en supprimant les repetitions et en l'optimisant pour les logiciels ATS. Garde toutes les informations factuelles (dates, entreprises, diplomes) inchangees. Retourne UNIQUEMENT un objet JSON strict, sans aucun texte avant ou apres, avec exactement cette forme :
{
  "version_amelioree": "",
  "changements_effectues": [],
  "explications": []
}
CV original :
"""
${rawText}
"""`;
  return callJSON<OptimizeCVResponse>(prompt);
}

export interface CompareJobResponse {
  score_compatibilite: number;
  competences_manquantes: string[];
  modifications_proposees: string[];
}

export async function compareToJob(rawText: string, jobOffer: string): Promise<CompareJobResponse> {
  const prompt = `Tu es un expert en recrutement. Compare le CV suivant a l'offre d'emploi fournie. Retourne UNIQUEMENT un objet JSON strict, sans aucun texte avant ou apres, avec exactement cette forme :
{
  "score_compatibilite": 0,
  "competences_manquantes": [],
  "modifications_proposees": []
}
score_compatibilite est un pourcentage de 0 a 100.
CV :
"""
${rawText}
"""
Offre d'emploi :
"""
${jobOffer}
"""`;
  return callJSON<CompareJobResponse>(prompt);
}

export interface CoverLetterResponse {
  contenu: string;
}

export async function generateCoverLetter(
  rawText: string,
  entreprise: string,
  poste: string,
  ton: string
): Promise<CoverLetterResponse> {
  const prompt = `Tu es un redacteur professionnel. Redige une lettre de motivation en francais pour le poste de "${poste}" chez "${entreprise}", avec un ton "${ton}", en te basant sur le profil du CV ci-dessous. Retourne UNIQUEMENT un objet JSON strict, sans aucun texte avant ou apres, avec exactement cette forme :
{
  "contenu": ""
}
CV :
"""
${rawText}
"""`;
  return callJSON<CoverLetterResponse>(prompt);
}

export interface SkillSuggestionResponse {
  competences_suggerees: string[];
}

export async function suggestSkills(rawText: string): Promise<SkillSuggestionResponse> {
  const prompt = `Tu es un conseiller carriere. En te basant sur le metier, les experiences et le secteur deduits du CV suivant, propose des competences pertinentes que le candidat pourrait ajouter. Retourne UNIQUEMENT un objet JSON strict avec exactement cette forme :
{
  "competences_suggerees": []
}
CV :
"""
${rawText}
"""`;
  return callJSON<SkillSuggestionResponse>(prompt);
}
