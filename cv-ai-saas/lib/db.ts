import fs from "fs";
import path from "path";
import { DBShape } from "./types";

// MVP storage: a single JSON file on disk.
// This keeps the project runnable with zero external services.
// For production, replace the functions below with real queries
// (Postgres + Prisma, Supabase, etc.) - the call sites never touch
// the file system directly, so swapping the backend is a one-file change.

const DB_PATH = path.join(process.cwd(), "data", "db.json");

function emptyDB(): DBShape {
  return {
    users: [],
    cvs: [],
    analyses: [],
    optimizations: [],
    jobComparisons: [],
    coverLetters: [],
    creditTransactions: [],
  };
}

function ensureDB(): void {
  if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(emptyDB(), null, 2));
  }
}

export function readDB(): DBShape {
  ensureDB();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as DBShape;
}

export function writeDB(db: DBShape): void {
  ensureDB();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Small helper so route handlers can do atomic-ish read/modify/write
// without repeating the read+write boilerplate everywhere.
export function updateDB<T>(mutator: (db: DBShape) => T): T {
  const db = readDB();
  const result = mutator(db);
  writeDB(db);
  return result;
}
