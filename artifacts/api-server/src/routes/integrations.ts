import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { cmsPrograms, cmsSubjects, cmsCurriculumEntries, cmsSettings } from "@workspace/db";
import { eq } from "drizzle-orm";
import { mockEnrollments } from "../lib/mock-enrollments";
import { isValidHttpsUrl } from "./settings";

const router = Router();

async function getCmsBaseUrl(): Promise<string | null> {
  const rows = await db.select().from(cmsSettings).where(eq(cmsSettings.key, "cms_base_url"));
  const value = rows.length > 0 ? rows[0].value : null;
  if (!value || !isValidHttpsUrl(value)) return null;
  return value;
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
    const response = await fetch(`${baseUrl}/api/integrations/curriculum`);
    if (!response.ok) {
      let body: unknown = null;
      try { body = await response.json(); } catch { /* ignore */ }
      res.status(502).json({ error: `CMS responded with status ${response.status}`, detail: body });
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

router.post("/integrations/enrollment-data/push", async (_req: Request, res: Response) => {
  const baseUrl = await getCmsBaseUrl();
  if (!baseUrl) {
    res.status(400).json({ error: "CMS base URL is not configured. Save it in Settings first." });
    return;
  }

  const enrollments = mockEnrollments.map((e) => ({
    ...e,
    subjectId: null,
    programId: null,
  }));

  let result: unknown;
  try {
    const response = await fetch(`${baseUrl}/api/integrations/enrollment-data`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollments }),
    });
    let body: unknown = null;
    try { body = await response.json(); } catch { /* ignore */ }
    if (!response.ok) {
      res.status(502).json({ error: `CMS responded with status ${response.status}`, detail: body });
      return;
    }
    result = body;
  } catch (err) {
    res.status(502).json({ error: `Failed to reach CMS: ${(err as Error).message}` });
    return;
  }

  res.json(result);
});

export default router;
