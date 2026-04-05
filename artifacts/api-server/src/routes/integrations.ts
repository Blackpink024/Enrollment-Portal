import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { cmsPrograms, cmsSubjects, cmsCurriculumEntries } from "@workspace/db";
import { mockEnrollments } from "../lib/mock-enrollments";

const router = Router();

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
  const [programs, subjects, curriculumEntries] = await Promise.all([
    db.select().from(cmsPrograms),
    db.select().from(cmsSubjects),
    db.select().from(cmsCurriculumEntries),
  ]);
  res.json({
    received: true,
    programs: programs.length,
    subjects: subjects.length,
    curriculumEntries: curriculumEntries.length,
  });
});

router.post("/integrations/enrollment-data/push", (_req: Request, res: Response) => {
  res.json({ sent: mockEnrollments.length });
});

export default router;
