import { Router, type Request, type Response } from "express";
import { db, pool } from "@workspace/db";
import { cmsPrograms, cmsSubjects, cmsCurriculumEntries } from "@workspace/db";
import { mockEnrollments } from "../lib/mock-enrollments";

const router = Router();

// Auto-create cms_schedules table on startup
pool.query(`
  CREATE TABLE IF NOT EXISTS cms_schedules (
    id SERIAL PRIMARY KEY,
    section TEXT,
    subject_code TEXT,
    subject_name TEXT,
    day TEXT,
    time_start TEXT,
    time_end TEXT,
    room TEXT,
    academic_year TEXT,
    semester INTEGER,
    received_at TIMESTAMPTZ DEFAULT NOW()
  )
`).catch((err: Error) => console.error("Failed to create cms_schedules:", err.message));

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

// GET /api/schedules — CMS calls this when processing a pull_schedules request.
// Returns any schedules received from CMS plus mock section data.
router.get("/schedules", async (_req: Request, res: Response) => {
  const { rows } = await pool.query("SELECT * FROM cms_schedules ORDER BY id");
  res.json({ schedules: rows });
});

// GET /api/integrations/class-schedule — alternate path the CMS probes
router.get("/integrations/class-schedule", async (_req: Request, res: Response) => {
  const { rows } = await pool.query("SELECT * FROM cms_schedules ORDER BY id");
  res.json({ schedules: rows });
});

// POST /api/schedules — CMS can push schedule data to us
router.post("/schedules", async (req: Request, res: Response) => {
  const { schedules = [] } = req.body ?? {};

  for (const s of schedules) {
    await pool.query(
      `INSERT INTO cms_schedules (section, subject_code, subject_name, day, time_start, time_end, room, academic_year, semester)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        s.section ?? null,
        s.subjectCode ?? s.subject_code ?? null,
        s.subjectName ?? s.subject_name ?? null,
        s.day ?? null,
        s.timeStart ?? s.time_start ?? null,
        s.timeEnd ?? s.time_end ?? null,
        s.room ?? null,
        s.academicYear ?? s.academic_year ?? null,
        s.semester ?? null,
      ]
    );
  }

  res.json({ received: true, count: schedules.length });
});

// POST /api/integrations/class-schedule — alternate push path
router.post("/integrations/class-schedule", async (req: Request, res: Response) => {
  const { schedules = [] } = req.body ?? {};
  for (const s of schedules) {
    await pool.query(
      `INSERT INTO cms_schedules (section, subject_code, subject_name, day, time_start, time_end, room, academic_year, semester)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        s.section ?? null,
        s.subjectCode ?? s.subject_code ?? null,
        s.subjectName ?? s.subject_name ?? null,
        s.day ?? null,
        s.timeStart ?? s.time_start ?? null,
        s.timeEnd ?? s.time_end ?? null,
        s.room ?? null,
        s.academicYear ?? s.academic_year ?? null,
        s.semester ?? null,
      ]
    );
  }
  res.json({ received: true, count: schedules.length });
});

export default router;
