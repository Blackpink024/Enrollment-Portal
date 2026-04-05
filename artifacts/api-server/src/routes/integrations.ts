import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { cmsPrograms, cmsSubjects, cmsCurriculumEntries, cmsSettings } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function getCmsBaseUrl(): Promise<string | null> {
  const rows = await db.select().from(cmsSettings).where(eq(cmsSettings.key, "cms_base_url"));
  return rows.length > 0 ? rows[0].value : null;
}

router.post("/integrations/curriculum", async (req: Request, res: Response) => {
  const { programs = [], subjects = [], curriculumEntries = [] } = req.body ?? {};

  for (const p of programs) {
    await db
      .insert(cmsPrograms)
      .values({ id: p.id, code: p.code, name: p.name, college: p.college ?? null, years: p.years ?? null })
      .onConflictDoUpdate({
        target: cmsPrograms.id,
        set: { code: p.code, name: p.name, college: p.college ?? null, years: p.years ?? null },
      });
  }

  for (const s of subjects) {
    await db
      .insert(cmsSubjects)
      .values({ id: s.id, code: s.code, name: s.name })
      .onConflictDoUpdate({
        target: cmsSubjects.id,
        set: { code: s.code, name: s.name },
      });
  }

  for (const e of curriculumEntries) {
    await db
      .insert(cmsCurriculumEntries)
      .values({
        id: e.id,
        programId: e.programId ?? null,
        subjectId: e.subjectId ?? null,
        yearLevel: e.yearLevel ?? null,
        semester: e.semester ?? null,
      })
      .onConflictDoUpdate({
        target: cmsCurriculumEntries.id,
        set: {
          programId: e.programId ?? null,
          subjectId: e.subjectId ?? null,
          yearLevel: e.yearLevel ?? null,
          semester: e.semester ?? null,
        },
      });
  }

  res.json({ received: true });
});

router.get("/integrations/curriculum", async (_req: Request, res: Response) => {
  const [programs, subjects, curriculumEntries] = await Promise.all([
    db.select().from(cmsPrograms),
    db.select().from(cmsSubjects),
    db.select().from(cmsCurriculumEntries),
  ]);
  res.json({ programs, subjects, curriculumEntries });
});

router.post("/integrations/curriculum/pull", async (_req: Request, res: Response) => {
  const baseUrl = await getCmsBaseUrl();
  if (!baseUrl) {
    res.status(400).json({ error: "CMS base URL is not configured. Save it in Settings first." });
    return;
  }

  let data: { programs?: unknown[]; subjects?: unknown[]; curriculumEntries?: unknown[] };
  try {
    const response = await fetch(`${baseUrl}/api/integrations/curriculum`, {
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) {
      res.status(502).json({ error: `CMS responded with status ${response.status}` });
      return;
    }
    data = await response.json() as typeof data;
  } catch (err) {
    res.status(502).json({ error: `Failed to reach CMS: ${(err as Error).message}` });
    return;
  }

  const programs = Array.isArray(data.programs) ? data.programs : [];
  const subjects = Array.isArray(data.subjects) ? data.subjects : [];
  const curriculumEntries = Array.isArray(data.curriculumEntries) ? data.curriculumEntries : [];

  for (const p of programs as Array<{ id: number; code: string; name: string; college?: string; years?: number }>) {
    await db
      .insert(cmsPrograms)
      .values({ id: p.id, code: p.code, name: p.name, college: p.college ?? null, years: p.years ?? null })
      .onConflictDoUpdate({
        target: cmsPrograms.id,
        set: { code: p.code, name: p.name, college: p.college ?? null, years: p.years ?? null },
      });
  }

  for (const s of subjects as Array<{ id: number; code: string; name: string }>) {
    await db
      .insert(cmsSubjects)
      .values({ id: s.id, code: s.code, name: s.name })
      .onConflictDoUpdate({
        target: cmsSubjects.id,
        set: { code: s.code, name: s.name },
      });
  }

  for (const e of curriculumEntries as Array<{ id: number; programId?: number; subjectId?: number; yearLevel?: number; semester?: number }>) {
    await db
      .insert(cmsCurriculumEntries)
      .values({
        id: e.id,
        programId: e.programId ?? null,
        subjectId: e.subjectId ?? null,
        yearLevel: e.yearLevel ?? null,
        semester: e.semester ?? null,
      })
      .onConflictDoUpdate({
        target: cmsCurriculumEntries.id,
        set: {
          programId: e.programId ?? null,
          subjectId: e.subjectId ?? null,
          yearLevel: e.yearLevel ?? null,
          semester: e.semester ?? null,
        },
      });
  }

  res.json({
    received: true,
    programs: programs.length,
    subjects: subjects.length,
    curriculumEntries: curriculumEntries.length,
  });
});

const mockEnrollments = [
  { section: "7-A", studentCount: 42, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "7-B", studentCount: 40, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "8-A", studentCount: 38, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "8-B", studentCount: 35, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "9-A", studentCount: 43, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "9-B", studentCount: 41, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "10-A", studentCount: 44, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "10-B", studentCount: 39, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "11-STEM-A", studentCount: 37, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "11-HUMSS-A", studentCount: 38, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "11-ABM-A", studentCount: 36, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "11-ICT-A", studentCount: 34, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "12-STEM-A", studentCount: 39, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
  { section: "12-ABM-A", studentCount: 40, academicYear: "2024-2025", semester: 1, subjectId: null, programId: null },
];

router.post("/integrations/enrollment-data/push", async (_req: Request, res: Response) => {
  const baseUrl = await getCmsBaseUrl();
  if (!baseUrl) {
    res.status(400).json({ error: "CMS base URL is not configured. Save it in Settings first." });
    return;
  }

  const programs = await db.select().from(cmsPrograms);
  const subjects = await db.select().from(cmsSubjects);
  const entries = await db.select().from(cmsCurriculumEntries);

  const enrollments = mockEnrollments.map((e) => {
    const matchingEntry = entries.find(() => true);
    const subjectId = matchingEntry?.subjectId ?? null;
    const programId = matchingEntry?.programId ?? null;

    const program = programs.find((p) => p.id === programId);
    const subject = subjects.find((s) => s.id === subjectId);

    return {
      ...e,
      subjectId: subject ? subject.id : null,
      programId: program ? program.id : null,
    };
  });

  let result: unknown;
  try {
    const response = await fetch(`${baseUrl}/api/integrations/enrollment-data`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollments }),
    });
    result = await response.json();
    if (!response.ok) {
      res.status(502).json({ error: `CMS responded with status ${response.status}`, detail: result });
      return;
    }
  } catch (err) {
    res.status(502).json({ error: `Failed to reach CMS: ${(err as Error).message}` });
    return;
  }

  res.json(result);
});

export default router;
