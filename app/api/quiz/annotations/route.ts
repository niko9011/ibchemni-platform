import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listAnnotations, parseAnnotation, saveAnnotation } from "@/lib/quiz-annotations";

/* Marks a signed-in student makes on the question images of the embedded quiz app (annotate.js).
   GET  ?chapter=<id>   -> { ok, marks: { qi: { t, d } } }
   PUT  { chapterId, qi, t, data }   data null = the marks of that question were removed
   Both answer for the signed-in account only; nothing can be read or written for somebody else. */

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_BODY_BYTES = 96 * 1024;

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Sign in to see your marks." }, { status: 401, headers: NO_STORE });
  const chapterId = new URL(request.url).searchParams.get("chapter") || "";
  if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(chapterId)) return NextResponse.json({ ok: false, error: "Unknown chapter." }, { status: 400, headers: NO_STORE });

  try {
    const marks = await listAnnotations(user.id, chapterId);
    return NextResponse.json({ ok: true, marks }, { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Could not load your marks." }, { status: 500, headers: NO_STORE });
  }
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Sign in to save your marks." }, { status: 401, headers: NO_STORE });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) return NextResponse.json({ ok: false, error: "Marks are too large." }, { status: 413, headers: NO_STORE });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid marks." }, { status: 400, headers: NO_STORE });
  }
  const record = parseAnnotation(body);
  if (!record) return NextResponse.json({ ok: false, error: "Invalid marks." }, { status: 400, headers: NO_STORE });

  try {
    const saved = await saveAnnotation(user.id, record);
    return NextResponse.json({ ok: true, t: saved.t }, { headers: NO_STORE });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Could not save your marks." }, { status: 500, headers: NO_STORE });
  }
}
