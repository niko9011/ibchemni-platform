import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, ResourceType } from "@prisma/client";
import { chapterProducts, productId, sectionTitles } from "@/lib/products";
import { KNOWN_DEFAULT_PASSWORD, MIN_PASSWORD_LENGTH } from "@/lib/passwords";

export type TeacherSeedResult = { created: boolean; generatedPassword: string | null };

export async function seedInitialData(prisma: PrismaClient): Promise<TeacherSeedResult> {
  const teacher = await seedTeacher(prisma);
  await seedProducts(prisma);
  return teacher;
}

/* Creates the teacher account once. It never changes the password of an account that already exists:
   the earlier version rewrote it with TEACHER_PASSWORD — or with the public default whenever that was
   not set — each time /api/setup was re-run, so anyone holding the setup token could take the
   teacher's place. The teacher changes the password on /admin.
   Returns a generated password only when the account was created and TEACHER_PASSWORD is missing or
   is the public default; it is meant to be shown to the teacher once. */
export async function seedTeacher(prisma: PrismaClient): Promise<TeacherSeedResult> {
  const teacherEmail = (process.env.TEACHER_EMAIL || "ibchemistryni@163.com").trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: teacherEmail }, select: { id: true } });
  if (existing) return { created: false, generatedPassword: null };   // an existing account of this address is left exactly as it is

  const configured = (process.env.TEACHER_PASSWORD || "").trim();
  const generatedPassword = configured.length >= MIN_PASSWORD_LENGTH && configured !== KNOWN_DEFAULT_PASSWORD
    ? null
    : randomBytes(18).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const passwordHash = await bcrypt.hash(generatedPassword || configured, 8);

  await prisma.user.create({ data: { email: teacherEmail, passwordHash, role: "TEACHER", name: "IB chem Ni" } });
  return { created: true, generatedPassword };
}

const periodicTrendVideos = [
  {
    sectionOrder: 1,
    title: "04-HL-S3.1-V01-Introduction-to-Periodic-Trends",
    vodFileId: "5001834813658987499"
  },
  {
    sectionOrder: 1,
    title: "04-HL-S3.1-V02-Atomic-Radius",
    vodFileId: "5001834813655939162"
  },
  {
    sectionOrder: 2,
    title: "04-HL-S3.1-V03-First-Ionization-Energy",
    vodFileId: "5001834813655687581"
  },
  {
    sectionOrder: 2,
    title: "04-HL-S3.1-V04-First-Ionization-Energy-Supplement",
    vodFileId: "5001834813656052337"
  }
] as const;

const transitionMetalVideos = [
  ["04-HL-S3.1-V05-Transition-Metals-Part-1", "5001834814491944537"],
  ["04-HL-S3.1-V06-Transition-Metals-Part-2", "5001834814493442184"],
  ["04-HL-S3.1-V07-Transition-Metals-Part-3", "5001834814490747146"],
  ["04-HL-S3.1-V08-Transition-Metals-Part-4", "5001834814492051032"],
  ["04-HL-S3.1-V09-Transition-Metals-Part-5", "5001834814490023126"]
] as const;

const hlPeriodicTrendChapterResources = [
  [ResourceType.PAST_PAPER, "04-HL-S3.1-R01-Past-Paper-Questions"],
  [ResourceType.PAST_PAPER, "04-HL-S3.1-R02-Past-Paper-Mark-Scheme"],
  [ResourceType.BLANK_HANDOUT, "04-HL-S3.1-R03-Student-Handout"],
  [ResourceType.COMPLETED_HANDOUT, "04-HL-S3.1-R04-Completed-Handout"]
] as const;

const hlPeriodicTrendResourceAliases = [
  {
    type: ResourceType.PAST_PAPER,
    title: "04-HL-S3.1-R01-Past-Paper-Questions",
    aliases: ["04-HL-S3.1-R03-Past-Paper-Questions", "Past Paper Questions"]
  },
  {
    type: ResourceType.PAST_PAPER,
    title: "04-HL-S3.1-R02-Past-Paper-Mark-Scheme",
    aliases: ["04-HL-S3.1-R04-Past-Paper-Mark-Scheme"]
  },
  {
    type: ResourceType.BLANK_HANDOUT,
    title: "04-HL-S3.1-R03-Student-Handout",
    aliases: ["04-HL-S3.1-R01-Student-Handout"]
  },
  {
    type: ResourceType.COMPLETED_HANDOUT,
    title: "04-HL-S3.1-R04-Completed-Handout",
    aliases: ["04-HL-S3.1-R02-Completed-Handout"]
  }
] as const;

const legacySectionResourceTitles = [
  "Checkpoint List",
  "Past Paper Questions",
  "Condensed Notes",
  ...sectionTitles.flatMap((sectionTitle) => [
    `${sectionTitle} Blank Handout`,
    `${sectionTitle} Completed Handout`,
    `${sectionTitle} Video`
  ])
];

const hlS1Part1Videos = [
  ["01-HL-S1PART1-V1-MASS-SPECTRUM", "5001834814778647107"],
  ["01-HL-S1PART1-V2-CALCULATION", "5001834814777427496"],
  ["01-HL-S1PART1-V3-SUCCESSIVE-IONIZATION-ENERGY", "5001834814777849024"],
  ["01-HL-S1PART1-V4-DEVIATION-OF-1ST-IE", "5001834814777846587"]
] as const;

const hlS1Part1Resources = [
  [ResourceType.PAST_PAPER, "01-HL-S1PART1-R01-Past-Paper-Questions"],
  [ResourceType.PAST_PAPER, "01-HL-S1PART1-R02-Past-Paper-Mark-Scheme"],
  [ResourceType.BLANK_HANDOUT, "01-HL-S1PART1-R03-Student-Handout"],
  [ResourceType.COMPLETED_HANDOUT, "01-HL-S1PART1-R04-Completed-Handout"]
] as const;

const hlS2ChapterResources = [
  [ResourceType.PAST_PAPER, "03-HL-S2-R01-Past-Paper-Questions"],
  [ResourceType.PAST_PAPER, "03-HL-S2-R02-Past-Paper-Mark-Scheme"],
  [ResourceType.BLANK_HANDOUT, "03-HL-S2-R03-Student-Handout"],
  [ResourceType.COMPLETED_HANDOUT, "03-HL-S2-R04-Completed-Handout"]
] as const;

const hlS2Videos = [
  ["03-HL-S2-V1-EXPANDED-OCTET", "5001834817386048325"],
  ["03-HL-S2-V2-FORMAL-CHARGE", "5001834817351050026"],
  ["03-HL-S2-V3-HYBRIZATION-SIGMA-PI-BOND", "5001834817352374006"],
  ["03-HL-S2-V4-RESONANCE-AND-DELOCALIZATION", "5001834817352859675"],
  ["03-HL-S2-V5-BENZENE-STRUCTURE", "5001834817352366267"]
] as const;

const hlS2ResourceAliases = [
  {
    type: ResourceType.PAST_PAPER,
    title: "03-HL-S2-R01-Past-Paper-Questions",
    aliases: ["Past Paper Questions"]
  },
  {
    type: ResourceType.PAST_PAPER,
    title: "03-HL-S2-R02-Past-Paper-Mark-Scheme",
    aliases: ["Past Paper Mark Scheme"]
  },
  {
    type: ResourceType.BLANK_HANDOUT,
    title: "03-HL-S2-R03-Student-Handout",
    aliases: sectionTitles.map((sectionTitle) => `${sectionTitle} Blank Handout`)
  },
  {
    type: ResourceType.COMPLETED_HANDOUT,
    title: "03-HL-S2-R04-Completed-Handout",
    aliases: sectionTitles.map((sectionTitle) => `${sectionTitle} Completed Handout`)
  }
] as const;

export async function seedHlS1Part1Videos(prisma: PrismaClient) {
  await seedProducts(prisma, "HL", 1);

  const id = productId("HL", "matter-and-atomic-structure");
  const section = await prisma.section.findFirst({
    where: { productId: id, order: 1 }
  });

  if (!section) throw new Error("HL S1 Part 1 section was not created.");

  await prisma.section.update({
    where: { id: section.id },
    data: { title: "S1 Part 1 · Mass Spectrometry and Ionization Energy" }
  });

  for (const [title, vodFileId] of hlS1Part1Videos) {
    await upsertVodLesson(prisma, id, section.id, title, vodFileId);
  }

  const keepVodFileIds = hlS1Part1Videos.map((video) => video[1]);
  await prisma.resource.deleteMany({
    where: {
      productId: id,
      sectionId: section.id,
      type: ResourceType.VIDEO,
      OR: [
        { vodFileId: null },
        { vodFileId: { notIn: [...keepVodFileIds] } }
      ]
    }
  });

  const keepResourceTitles = hlS1Part1Resources.map((resource) => resource[1]);
  await prisma.resource.deleteMany({
    where: {
      productId: id,
      sectionId: section.id,
      type: { not: ResourceType.VIDEO },
      title: { notIn: [...keepResourceTitles] }
    }
  });
  for (const [type, title] of hlS1Part1Resources) {
    await upsertSectionResource(prisma, id, section.id, type, title, false);
  }
}

export async function organizeHlS2Content(prisma: PrismaClient) {
  await seedProducts(prisma, "HL", 3);

  const id = productId("HL", "chemical-bonding");
  const sections = await prisma.section.findMany({
    where: { productId: id },
    orderBy: { order: "asc" }
  });

  for (const section of sections) {
    await prisma.section.update({
      where: { id: section.id },
      data: { title: section.order === 1 ? "S2 · Models of Bonding and Structure" : `Archive ${section.order}` }
    });
  }

  for (const [title, vodFileId] of hlS2Videos) {
    await upsertVodLesson(prisma, id, null, title, vodFileId);
  }

  // Keep any real S2 videos already connected, but move them into the flat chapter list.
  await prisma.resource.updateMany({
    where: {
      productId: id,
      type: ResourceType.VIDEO,
      vodFileId: { not: null }
    },
    data: { sectionId: null, isPreview: false }
  });

  // Preserve an already uploaded legacy PDF by renaming it to the new numbered slot.
  for (const resource of hlS2ResourceAliases) {
    const uploaded = await prisma.resource.findFirst({
      where: {
        productId: id,
        type: resource.type,
        title: { in: [...resource.aliases] },
        storageKey: { not: null }
      },
      orderBy: { id: "asc" }
    });

    if (uploaded) {
      await prisma.resource.update({
        where: { id: uploaded.id },
        data: { title: resource.title, sectionId: null, isPreview: false }
      });
    }
  }

  // S2 is presented as one chapter-level list, matching the current Unit 3 layout.
  await prisma.resource.deleteMany({
    where: { productId: id, sectionId: { not: null } }
  });

  await prisma.resource.deleteMany({
    where: {
      productId: id,
      sectionId: null,
      OR: [
        { title: { in: [...legacySectionResourceTitles] } },
        { type: ResourceType.VIDEO, vodFileId: null }
      ]
    }
  });

  for (const [type, title] of hlS2ChapterResources) {
    await upsertChapterResource(prisma, id, type, title);
  }
}

export async function seedPeriodicTrendVideos(prisma: PrismaClient) {
  await seedProducts(prisma, "SL", 4);
  await seedProducts(prisma, "HL", 4);

  for (const level of ["SL", "HL"] as const) {
    const id = productId(level, "periodic-trends");
    const sectionTitlesByOrder = ["Periodic Trends", "Ionization Energy", "Exam Practice", level === "HL" ? "HL Transition Metals" : "Additional Resources"];

    const sections = await prisma.section.findMany({
      where: { productId: id },
      orderBy: { order: "asc" }
    });

    for (const section of sections) {
      await prisma.section.update({
        where: { id: section.id },
        data: { title: sectionTitlesByOrder[section.order - 1] || section.title }
      });
    }

    for (const video of periodicTrendVideos) {
      const section = sections.find((item) => item.order === video.sectionOrder);
      const levelTitle = video.title.replace("04-HL-", `04-${level}-`);
      if (section) await upsertVodLesson(prisma, id, section.id, levelTitle, video.vodFileId);
    }

    if (level === "HL") {
      const transitionSection = sections.find((item) => item.order === 4);
      if (transitionSection) {
        for (const [title, vodFileId] of transitionMetalVideos) {
          await upsertVodLesson(prisma, id, transitionSection.id, title, vodFileId);
        }
      }
    }
  }

  await organizeHlPeriodicTrendContent(prisma);
}

export async function organizeHlPeriodicTrendContent(prisma: PrismaClient) {
  await seedProducts(prisma, "HL", 4);

  const id = productId("HL", "periodic-trends");
  const chapterVideos = [
    ...periodicTrendVideos.map((video) => [video.title, video.vodFileId] as const),
    ...transitionMetalVideos
  ];
  const keepVodFileIds = chapterVideos.map((video) => video[1]);
  const sections = await prisma.section.findMany({
    where: { productId: id },
    orderBy: { order: "asc" }
  });

  for (const section of sections) {
    await prisma.section.update({
      where: { id: section.id },
      data: { title: section.order === 1 ? "Chapter Content" : `Archive ${section.order}` }
    });
  }

  for (const [title, vodFileId] of chapterVideos) {
    await upsertVodLesson(prisma, id, null, title, vodFileId);
  }

  for (const resource of hlPeriodicTrendResourceAliases) {
    await prisma.resource.updateMany({
      where: {
        productId: id,
        type: resource.type,
        title: { in: [...resource.aliases] }
      },
      data: {
        title: resource.title,
        sectionId: null,
        isPreview: false
      }
    });

    const matching = await prisma.resource.findMany({
      where: {
        productId: id,
        sectionId: null,
        type: resource.type,
        title: resource.title
      },
      orderBy: { id: "asc" }
    });
    const keep = matching.find((item) => item.storageKey || item.vodFileId) || matching[0];

    if (keep) {
      await prisma.resource.deleteMany({
        where: {
          productId: id,
          sectionId: null,
          type: resource.type,
          title: resource.title,
          id: { not: keep.id },
          storageKey: null,
          vodFileId: null
        }
      });
    }
  }

  // Flatten HL S3.1 into one numbered chapter list and remove every old section item.
  await prisma.resource.deleteMany({
    where: {
      productId: id,
      sectionId: { not: null }
    }
  });

  await prisma.resource.deleteMany({
    where: {
      productId: id,
      sectionId: null,
      type: ResourceType.VIDEO,
      OR: [
        { vodFileId: null },
        { vodFileId: { notIn: [...keepVodFileIds] } }
      ]
    }
  });

  await prisma.resource.deleteMany({
    where: {
      productId: id,
      sectionId: null,
      title: { in: [...legacySectionResourceTitles] }
    }
  });

  for (const [type, title] of hlPeriodicTrendChapterResources) {
    await upsertChapterResource(prisma, id, type, title);
  }
}

async function upsertVodLesson(
  prisma: PrismaClient,
  productIdValue: string,
  sectionId: string | null,
  title: string,
  vodFileId: string
) {
  const existing = await prisma.resource.findFirst({
    where: {
      productId: productIdValue,
      sectionId,
      type: ResourceType.VIDEO,
      OR: [{ vodFileId }, { title }]
    }
  });

  if (existing) {
    await prisma.resource.update({
      where: { id: existing.id },
      data: { sectionId, title, vodFileId, isPreview: false }
    });
    return;
  }

  const placeholder = await prisma.resource.findFirst({
    where: {
      productId: productIdValue,
      sectionId,
      type: ResourceType.VIDEO,
      vodFileId: null
    }
  });

  if (placeholder) {
    await prisma.resource.update({
      where: { id: placeholder.id },
      data: { sectionId, title, vodFileId, isPreview: false }
    });
    return;
  }

  await prisma.resource.create({
    data: {
      productId: productIdValue,
      sectionId,
      type: ResourceType.VIDEO,
      title,
      vodFileId,
      isPreview: false
    }
  });
}

async function upsertChapterResource(
  prisma: PrismaClient,
  productIdValue: string,
  type: ResourceType,
  title: string
) {
  const existing = await prisma.resource.findFirst({
    where: { productId: productIdValue, sectionId: null, type, title },
    orderBy: { id: "asc" }
  });

  if (existing) {
    await prisma.resource.update({ where: { id: existing.id }, data: { isPreview: false } });
    return;
  }

  await prisma.resource.create({
    data: { productId: productIdValue, type, title, isPreview: false }
  });
}

export async function seedProducts(prisma: PrismaClient, onlyLevel?: "SL" | "HL", onlyChapterNo?: number) {
  for (const [slug, chapterNo, title, slPrice] of chapterProducts) {
    if (onlyChapterNo && chapterNo !== onlyChapterNo) continue;

    for (const level of ["SL", "HL"] as const) {
      if (onlyLevel && onlyLevel !== level) continue;

      const id = productId(level, slug);
      const priceCny = slPrice + (level === "HL" ? 500 : 0);

      await prisma.product.upsert({
        where: { id },
        update: {
          level,
          chapterNo,
          title,
          priceCny,
          description: `${level} chapter course for ${title}.`
        },
        create: {
          id,
          level,
          chapterNo,
          title,
          priceCny,
          description: `${level} chapter course for ${title}.`
        }
      });

      for (const [index, sectionTitle] of sectionTitles.entries()) {
        await prisma.section.upsert({
          where: { productId_order: { productId: id, order: index + 1 } },
          update: { title: sectionTitle },
          create: { productId: id, order: index + 1, title: sectionTitle }
        });
      }
    }
  }
}

async function upsertSectionResource(
  prisma: PrismaClient,
  productIdValue: string,
  sectionId: string,
  type: ResourceType,
  title: string,
  isPreview: boolean
) {
  const existing = await prisma.resource.findFirst({ where: { productId: productIdValue, sectionId, type, title } });
  if (existing) {
    await prisma.resource.update({ where: { id: existing.id }, data: { isPreview } });
    return;
  }
  await prisma.resource.create({
    data: { productId: productIdValue, sectionId, type, title, isPreview }
  });
}
