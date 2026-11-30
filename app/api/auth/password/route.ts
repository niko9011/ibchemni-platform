import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireTeacher } from "@/lib/auth";
import { isAcceptableTeacherPassword } from "@/lib/passwords";

/* The teacher changes her own password from the admin page. The current password is required, so a
   borrowed or forgotten browser session is not enough to take the account over. */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const back = (result: string) => NextResponse.redirect(new URL(`/admin?password=${encodeURIComponent(result)}`, request.url), 303);

  const teacher = await requireTeacher();
  if (!teacher) return back("signed-out");

  const form = await request.formData();
  const current = String(form.get("current") || "");
  const next = String(form.get("next") || "");
  const repeat = String(form.get("repeat") || "");

  const verdict = isAcceptableTeacherPassword(next, teacher.email || "");
  if (verdict !== true) return back(verdict);
  if (next === current) return back("obvious");
  if (next !== repeat) return back("mismatch");

  const account = await prisma.user.findUnique({ where: { id: teacher.id }, select: { passwordHash: true } });
  if (!account || !(await bcrypt.compare(current, account.passwordHash))) return back("wrong-current");

  await prisma.user.update({ where: { id: teacher.id }, data: { passwordHash: await bcrypt.hash(next, 8) } });
  return back("changed");
}
