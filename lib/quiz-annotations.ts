/* Marks a student makes on a question image in the embedded quiz app (annotate.js): pen and
   highlighter strokes plus a short note, one record per question.

   The table is created on first use with idempotent statements, the same way the practice tables
   are (lib/practice-schema.ts), so deploying needs no manual migration step. The queries are plain
   SQL with bound parameters; nothing here changes the Prisma schema. */

import { prisma } from "@/lib/db";

export const ANNOTATION_LIMITS = { strokes: 150, points: 800, note: 2000, chars: 64000, questions: 500 } as const;

export type AnnotationData = { s?: Stroke[]; n?: string };
export type Stroke = { t: "p" | "h"; w: number; c?: string; p: number[] };
export type AnnotationRecord = { chapterId: string; qi: number; data: AnnotationData | null; t: number };

const statements = [
  `CREATE TABLE IF NOT EXISTS "QuizAnnotation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "chapterId" TEXT NOT NULL,
    "qi" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "t" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuizAnnotation_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "QuizAnnotation_userId_chapterId_qi_key" ON "QuizAnnotation"("userId", "chapterId", "qi");`,
  `DO $$ BEGIN
    ALTER TABLE "QuizAnnotation" ADD CONSTRAINT "QuizAnnotation_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`
];

let ensured: Promise<void> | null = null;

async function tableExists(): Promise<boolean> {
  const rows = (await prisma.$queryRaw`SELECT to_regclass('"QuizAnnotation"')::text AS name`) as unknown as { name: string | null }[];
  return rows.length > 0 && !!rows[0].name;
}

export function ensureAnnotationSchema(): Promise<void> {
  if (!ensured) {
    ensured = (async () => {
      try {
        for (const statement of statements) await prisma.$executeRawUnsafe(statement);
      } catch (error) {
        // two server instances may run the statements at the same moment; what matters is that
        // the table is there afterwards. Anything else is reported to the caller.
        if (!(await tableExists().catch(() => false))) throw error;
      }
    })().catch((error) => {
      ensured = null;
      throw error;
    });
  }
  return ensured;
}

async function withTable<T>(run: () => Promise<T>): Promise<T> {
  await ensureAnnotationSchema();
  try {
    return await run();
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code !== "P2021" && code !== "P2022") throw error;      // any other error is the caller's
    ensured = null;
    await ensureAnnotationSchema();
    return run();
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/* Checks one record sent by the quiz app and returns it in a plain, known shape, or null when it
   is not acceptable (wrong types, oversized, absurd coordinates). Unknown keys are dropped. */
export function parseAnnotation(body: unknown): AnnotationRecord | null {
  if (!isPlainObject(body)) return null;
  const chapterId = typeof body.chapterId === "string" ? body.chapterId : "";
  if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(chapterId)) return null;
  const qi = body.qi;
  if (typeof qi !== "number" || !Number.isInteger(qi) || qi < 0 || qi >= ANNOTATION_LIMITS.questions) return null;
  const t = typeof body.t === "number" && Number.isFinite(body.t) && body.t >= 0 ? Math.min(Math.round(body.t), 1e14) : Date.now();

  if (body.data === null || body.data === undefined) return { chapterId, qi, data: null, t };
  if (!isPlainObject(body.data)) return null;

  let data: AnnotationData;
  try {
    if (JSON.stringify(body.data).length > ANNOTATION_LIMITS.chars) return null;
  } catch {
    return null;
  }

  const strokes: Stroke[] = [];
  if (body.data.s !== undefined) {
    if (!Array.isArray(body.data.s) || body.data.s.length > ANNOTATION_LIMITS.strokes) return null;
    for (const raw of body.data.s) {
      if (!isPlainObject(raw)) return null;
      if (raw.t !== "p" && raw.t !== "h") return null;
      const w = raw.w;
      if (typeof w !== "number" || !Number.isFinite(w) || w <= 0 || w > 0.2) return null;
      const p = raw.p;
      if (!Array.isArray(p) || p.length < 2 || p.length % 2 !== 0 || p.length > ANNOTATION_LIMITS.points * 2) return null;
      for (const v of p) if (typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 100000) return null;
      const stroke: Stroke = { t: raw.t, w, p: p as number[] };
      if (typeof raw.c === "string" && /^#[0-9A-Fa-f]{6}$/.test(raw.c)) stroke.c = raw.c;
      strokes.push(stroke);
    }
  }
  let note: string | undefined;
  if (body.data.n !== undefined && body.data.n !== null) {
    if (typeof body.data.n !== "string") return null;
    const trimmed = body.data.n.slice(0, ANNOTATION_LIMITS.note);
    if (trimmed.trim()) note = trimmed;
  }
  if (!strokes.length && !note) return { chapterId, qi, data: null, t };
  data = strokes.length ? { s: strokes } : {};
  if (note) data.n = note;
  return { chapterId, qi, data, t };
}

type Row = { qi: number; data: unknown; t: bigint };

/* Every mark of one chapter that belongs to one account: { qi: { t, d } } */
export async function listAnnotations(userId: string, chapterId: string): Promise<Record<number, { t: number; d: unknown }>> {
  const rows = (await withTable(() => prisma.$queryRawUnsafe(
    `SELECT "qi", "data", "t" FROM "QuizAnnotation" WHERE "userId" = $1 AND "chapterId" = $2 ORDER BY "qi"`,
    userId, chapterId
  ))) as unknown as Row[];
  const out: Record<number, { t: number; d: unknown }> = {};
  for (const row of rows) out[Number(row.qi)] = { t: Number(row.t), d: row.data };
  return out;
}

/* Writes one question's marks; null removes the record. Returns the time stored. */
export async function saveAnnotation(userId: string, record: AnnotationRecord): Promise<{ t: number }> {
  await withTable(async () => {
    if (!record.data) {
      await prisma.$executeRawUnsafe(`DELETE FROM "QuizAnnotation" WHERE "userId" = $1 AND "chapterId" = $2 AND "qi" = $3`, userId, record.chapterId, record.qi);
      return;
    }
    const json = JSON.stringify(record.data);
    await prisma.$executeRawUnsafe(
      `INSERT INTO "QuizAnnotation" ("id", "userId", "chapterId", "qi", "data", "t")
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)
       ON CONFLICT ("userId", "chapterId", "qi")
       DO UPDATE SET "data" = EXCLUDED."data", "t" = EXCLUDED."t"`,
      "qa_" + userId.slice(0, 8) + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      userId, record.chapterId, record.qi, json, Math.round(record.t)
    );
  });
  return { t: record.t };
}
