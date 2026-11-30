import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import type { PrismaClient } from "@prisma/client";
import { prisma as sharedPrisma } from "@/lib/db";
import { requireTeacher } from "@/lib/auth";
import {
  organizeHlPeriodicTrendContent,
  organizeHlS2Content,
  seedHlS1Part1Videos,
  seedInitialData,
  seedPeriodicTrendVideos,
  seedProducts,
  seedTeacher
} from "@/lib/seed-data";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const schemaStatements = [
  `DO $$ BEGIN
    CREATE TYPE "Role" AS ENUM ('TEACHER', 'STUDENT');
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `DO $$ BEGIN
    CREATE TYPE "ResourceType" AS ENUM (
      'VIDEO',
      'BLANK_HANDOUT',
      'COMPLETED_HANDOUT',
      'CHECKPOINT_LIST',
      'PAST_PAPER',
      'CONDENSED_NOTES'
    );
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'STUDENT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");`,
  `CREATE TABLE IF NOT EXISTS "Product" (
    "id" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "chapterNo" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "priceCny" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "Section" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Section_productId_order_key" ON "Section"("productId", "order");`,
  `CREATE TABLE IF NOT EXISTS "Resource" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sectionId" TEXT,
    "type" "ResourceType" NOT NULL,
    "title" TEXT NOT NULL,
    "storageKey" TEXT,
    "vodFileId" TEXT,
    "isPreview" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "Enrollment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Enrollment_userId_productId_key" ON "Enrollment"("userId", "productId");`,
  `CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
  );`,
  `DO $$ BEGIN
    ALTER TABLE "Section" ADD CONSTRAINT "Section_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `DO $$ BEGIN
    ALTER TABLE "Resource" ADD CONSTRAINT "Resource_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `DO $$ BEGIN
    ALTER TABLE "Resource" ADD CONSTRAINT "Resource_sectionId_fkey"
    FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `DO $$ BEGIN
    ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `DO $$ BEGIN
    ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `DO $$ BEGIN
    ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey"
    FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `CREATE TABLE IF NOT EXISTS "FreeResource" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "topic" TEXT,
    "url" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FreeResource_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "Question" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "writtenAnswer" TEXT NOT NULL,
    "imageUrl" TEXT,
    "videoUrl" TEXT,
    "relatedProductId" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "QuestionSubmission" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "fileUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "QuestionSubmission_pkey" PRIMARY KEY ("id")
  );`,
  `DO $$ BEGIN
    ALTER TABLE "QuestionSubmission" ADD CONSTRAINT "QuestionSubmission_studentId_fkey"
    FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  EXCEPTION WHEN duplicate_object THEN null;
  END $$;`,
  `CREATE TABLE IF NOT EXISTS "DiagnosisRequest" (
    "id" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "school" TEXT,
    "gradeLevel" TEXT,
    "courseLevel" TEXT,
    "currentGrade" TEXT,
    "targetGrade" TEXT,
    "difficultTopics" TEXT,
    "iaStatus" TEXT,
    "examDate" TEXT,
    "weeklyStudyTime" TEXT,
    "message" TEXT,
    "status" TEXT NOT NULL DEFAULT 'New',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DiagnosisRequest_pkey" PRIMARY KEY ("id")
  );`
];

const contentStatements = schemaStatements.slice(-5);
const questionMediaStatements = [
  `ALTER TABLE "Question" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT;`
];

function normalizeSetupToken(value: string | null | undefined) {
  const trimmed = value?.trim() || "";
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1).trim();
    }
  }
  return trimmed;
}

/* The setup token is compared without revealing how long it is or whether one is configured. */
function setupTokenMatches(given: string | null | undefined) {
  const expected = normalizeSetupToken(process.env.SETUP_TOKEN);
  if (expected.length < 16) return false;                       // a short token is not accepted
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(expected), digest(normalizeSetupToken(given)));
}

/* The token only opens the setup for a brand-new database, i.e. while there is no teacher account.
   Once the teacher exists it is worthless — a leaked token must never be a way back into the teacher
   account — and only the signed-in teacher can run setup steps. */
async function setupTokenStillUsable(prisma: PrismaClient) {
  // Only a database that has no User table at all counts as new. Any other failure to answer
  // (no connection, unknown error) is read as "a teacher exists", so the token stays closed.
  try {
    return (await prisma.user.count({ where: { role: "TEACHER" } })) === 0;
  } catch (error) {
    return (error as { code?: string }).code === "P2021";
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  // the shared client of the app: one connection pool for every route
  const prisma = sharedPrisma;
  const tokenAuthorized = setupTokenMatches(url.searchParams.get("token")) && (await setupTokenStillUsable(prisma));
  const teacher = tokenAuthorized ? null : await requireTeacher();
  if (!tokenAuthorized && !teacher) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const step = url.searchParams.get("step") || "all";
  const levelParam = url.searchParams.get("level");
  const chapterParam = url.searchParams.get("chapter");
  let generatedTeacherPassword: string | null = null;

  try {
    if (step === "schema" || step === "all") {
      for (const statement of schemaStatements) {
        await prisma.$executeRawUnsafe(statement);
      }
    }

    if (step === "teacher") {
      generatedTeacherPassword = (await seedTeacher(prisma)).generatedPassword;
    } else if (step === "content") {
      for (const statement of contentStatements) {
        await prisma.$executeRawUnsafe(statement);
      }
    } else if (step === "question-media") {
      for (const statement of questionMediaStatements) {
        await prisma.$executeRawUnsafe(statement);
      }
    } else if (step === "product") {
      if (levelParam !== "SL" && levelParam !== "HL") {
        return NextResponse.json({ ok: false, error: "Use level=SL or level=HL." }, { status: 400 });
      }

      const chapterNo = Number(chapterParam);
      if (!Number.isInteger(chapterNo) || chapterNo < 1 || chapterNo > 11) {
        return NextResponse.json({ ok: false, error: "Use chapter=1 to chapter=11." }, { status: 400 });
      }

      await seedProducts(prisma, levelParam, chapterNo);
    } else if (step === "products-sl") {
      await seedProducts(prisma, "SL");
    } else if (step === "products-hl") {
      await seedProducts(prisma, "HL");
    } else if (step === "vod-periodic-trends") {
      await seedPeriodicTrendVideos(prisma);
    } else if (step === "organize-hl-s31" || step === "hl-s31-resources") {
      await organizeHlPeriodicTrendContent(prisma);
    } else if (step === "vod-hl-s1-part1" || step === "hl-s1-part1-resources") {
      await seedHlS1Part1Videos(prisma);
    } else if (step === "organize-hl-s2" || step === "hl-s2-resources") {
      await organizeHlS2Content(prisma);
    } else if (step === "all") {
      generatedTeacherPassword = (await seedInitialData(prisma)).generatedPassword;
    } else if (step !== "schema") {
      return NextResponse.json(
        { ok: false, error: "Unknown setup step. Use schema, content, question-media, teacher, product, products-sl, products-hl, vod-periodic-trends, organize-hl-s31, hl-s31-resources, vod-hl-s1-part1, hl-s1-part1-resources, organize-hl-s2, hl-s2-resources, or all." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      step,
      level: levelParam,
      chapter: chapterParam,
      authorizedBy: teacher ? "teacher-session" : "setup-token",
      message: `Setup step "${step}" completed.`,
      ...(generatedTeacherPassword
        ? { generatedTeacherPassword, note: "Shown once: the teacher account was created with this password because TEACHER_PASSWORD is not set to one of its own. Sign in with it and change it on the admin page." }
        : {})
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown setup error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
