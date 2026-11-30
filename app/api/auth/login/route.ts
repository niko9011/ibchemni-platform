import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";

const WRONG_SIGNIN = "Email or password is incorrect";

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // the same answer for an unknown account and for a wrong password, so the page cannot be used to find out which emails exist
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(WRONG_SIGNIN)}`, request.url), 303);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(WRONG_SIGNIN)}`, request.url), 303);
  }

  await createSession(user.id);
  return NextResponse.redirect(new URL(user.role === "TEACHER" ? "/admin" : "/dashboard", request.url), 303);
}
