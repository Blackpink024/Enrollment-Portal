import { Router, type Request, type Response, type NextFunction } from "express";
import { pool } from "@workspace/db";

const router = Router();

// ─── Table creation + seed on startup ────────────────────────────────────────
// All four tables are created and seeded in a single init promise.
// Route handlers await this promise before processing any request,
// ensuring the DB is ready even on the first cold-start request.

const initPromise: Promise<void> = (async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      student_id TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      grade_level TEXT NOT NULL,
      section TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      gender TEXT NOT NULL,
      email TEXT,
      contact_number TEXT,
      date_of_birth TEXT,
      address TEXT,
      guardian_name TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`
    INSERT INTO students (student_id, first_name, last_name, grade_level, section, status, gender, email, contact_number, date_of_birth, address, guardian_name)
    VALUES
      ('2024-0001','Maria','Santos','Grade 11','11-STEM-A','Active','Female','maria.santos@email.com','09171234567','2007-03-15','123 Rizal St., Manila','Jose Santos'),
      ('2024-0002','Juan','Dela Cruz','Grade 10','10-A','Active','Male','juan.delacruz@email.com','09281234567','2008-07-22','456 Bonifacio Ave., Quezon City','Ana Dela Cruz'),
      ('2024-0003','Angelica','Reyes','Grade 12','12-ABM-A','Active','Female','angelica.reyes@email.com','09391234567','2006-11-05','789 Mabini St., Pasig','Roberto Reyes'),
      ('2024-0004','Carlo','Garcia','Grade 9','9-B','Inactive','Male','carlo.garcia@email.com','09461234567','2009-01-18','321 Luna St., Makati','Elena Garcia'),
      ('2024-0005','Patricia','Lim','Grade 11','11-HUMSS-A','Active','Female','patricia.lim@email.com','09551234567','2007-05-30','654 Aguinaldo Rd., Taguig','Michael Lim'),
      ('2024-0006','Ramon','Mendoza','Grade 10','10-B','Active','Male','ramon.mendoza@email.com','09661234567','2008-09-12','987 Magsaysay Blvd., Mandaluyong','Lucia Mendoza'),
      ('2024-0007','Sophia','Tan','Grade 8','8-A','Active','Female','sophia.tan@email.com','09771234567','2010-04-08','246 Quezon Ave., Caloocan','Benito Tan'),
      ('2024-0008','Miguel','Ramos','Grade 12','12-STEM-A','Pending','Male','miguel.ramos@email.com','09881234567','2006-12-25','135 Epifanio Blvd., Pasay','Carmen Ramos'),
      ('2024-0009','Isabella','Cruz','Grade 7','7-A','Active','Female','isabella.cruz@email.com','09911234567','2011-02-14','579 Legaspi St., Paranaque','Fernando Cruz'),
      ('2024-0010','Daniel','Aquino','Grade 11','11-ICT-A','Active','Male','daniel.aquino@email.com','09221234567','2007-08-19','864 Katipunan Ave., Quezon City','Rosario Aquino')
    ON CONFLICT (student_id) DO NOTHING
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sections (
      id SERIAL PRIMARY KEY,
      section_name TEXT UNIQUE NOT NULL,
      grade_level TEXT NOT NULL,
      adviser TEXT NOT NULL,
      room TEXT NOT NULL,
      capacity INTEGER NOT NULL DEFAULT 40,
      enrolled INTEGER NOT NULL DEFAULT 0,
      schedule TEXT,
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`
    INSERT INTO sections (section_name, grade_level, adviser, room, capacity, enrolled, schedule, status)
    VALUES
      ('7-A','Grade 7','Mrs. Santos','Room 101',45,42,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('7-B','Grade 7','Mr. Dela Cruz','Room 102',45,40,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('8-A','Grade 8','Mrs. Reyes','Room 201',45,38,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('8-B','Grade 8','Mr. Garcia','Room 202',45,35,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('9-A','Grade 9','Mrs. Lim','Room 301',45,43,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('9-B','Grade 9','Mr. Mendoza','Room 302',45,41,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('10-A','Grade 10','Mrs. Tan','Room 401',45,44,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('10-B','Grade 10','Mr. Ramos','Room 402',45,39,'Mon-Fri 7:00AM-3:00PM','Active'),
      ('11-STEM-A','Grade 11','Mrs. Cruz','STE Lab 1',40,37,'Mon-Fri 7:00AM-4:00PM','Active'),
      ('11-HUMSS-A','Grade 11','Mr. Aquino','Room 501',40,38,'Mon-Fri 7:00AM-4:00PM','Active'),
      ('11-ABM-A','Grade 11','Mrs. Villanueva','Room 502',40,36,'Mon-Fri 7:00AM-4:00PM','Active'),
      ('11-ICT-A','Grade 11','Mr. Fernandez','ICT Lab 1',40,34,'Mon-Fri 7:00AM-4:00PM','Active'),
      ('12-STEM-A','Grade 12','Mrs. Castillo','STE Lab 2',40,39,'Mon-Fri 7:00AM-4:00PM','Active'),
      ('12-ABM-A','Grade 12','Mr. Bautista','Room 601',40,40,'Mon-Fri 7:00AM-4:00PM','Active')
    ON CONFLICT (section_name) DO NOTHING
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS academic_years (
      id SERIAL PRIMARY KEY,
      year TEXT NOT NULL,
      semester TEXT NOT NULL,
      start_date TEXT,
      end_date TEXT,
      enrollment_start TEXT,
      enrollment_end TEXT,
      status TEXT NOT NULL DEFAULT 'Upcoming',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (year, semester)
    )
  `);
  await pool.query(`
    INSERT INTO academic_years (year, semester, start_date, end_date, enrollment_start, enrollment_end, status)
    VALUES
      ('2024-2025','1st Semester','2024-06-03','2024-10-25','2024-05-27','2024-06-07','Active'),
      ('2024-2025','2nd Semester','2024-11-04','2025-03-28','2024-10-28','2024-11-01','Upcoming'),
      ('2023-2024','1st Semester','2023-06-05','2023-10-27','2023-05-29','2023-06-02','Completed'),
      ('2023-2024','2nd Semester','2023-11-06','2024-03-29','2023-10-30','2023-11-03','Completed')
    ON CONFLICT (year, semester) DO NOTHING
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS enrollment_requests (
      id SERIAL PRIMARY KEY,
      reference_no TEXT UNIQUE NOT NULL,
      student_name TEXT NOT NULL,
      grade_level TEXT NOT NULL,
      preferred_section TEXT,
      submitted_date TEXT,
      status TEXT NOT NULL DEFAULT 'Pending',
      remarks TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`
    INSERT INTO enrollment_requests (reference_no, student_name, grade_level, preferred_section, submitted_date, status, remarks)
    VALUES
      ('REQ-2024-0001','Lorenzo Villanueva','Grade 7','7-A','2024-06-01','Pending','Awaiting document submission'),
      ('REQ-2024-0002','Andrea Fernandez','Grade 11','11-STEM-A','2024-06-02','Approved','All documents complete'),
      ('REQ-2024-0003','Marco Castillo','Grade 9','9-A','2024-06-03','For Review','Missing birth certificate'),
      ('REQ-2024-0004','Katrina Bautista','Grade 12','12-ABM-A','2024-06-04','Approved','Transferee - documents verified'),
      ('REQ-2024-0005','Paulo Jimenez','Grade 8','8-B','2024-06-05','Rejected','Incomplete requirements'),
      ('REQ-2024-0006','Camille Torres','Grade 10','10-A','2024-06-06','Pending',''),
      ('REQ-2024-0007','Jerome Pascual','Grade 11','11-HUMSS-A','2024-06-07','For Review','Needs Grade 10 card'),
      ('REQ-2024-0008','Nikki Reyes','Grade 7','7-B','2024-06-08','Approved','All requirements complete')
    ON CONFLICT (reference_no) DO NOTHING
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS enrolled_students (
      id SERIAL PRIMARY KEY,
      student_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      grade_level TEXT NOT NULL,
      section TEXT NOT NULL,
      enrolled_date TEXT,
      academic_year TEXT NOT NULL,
      semester TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Enrolled',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (student_id, academic_year, semester)
    )
  `);
  await pool.query(`
    INSERT INTO enrolled_students (student_id, student_name, grade_level, section, enrolled_date, academic_year, semester, status)
    VALUES
      ('2024-0001','Maria Santos','Grade 11','11-STEM-A','2024-06-10','2024-2025','1st Semester','Enrolled'),
      ('2024-0002','Juan Dela Cruz','Grade 10','10-A','2024-06-10','2024-2025','1st Semester','Enrolled'),
      ('2024-0003','Angelica Reyes','Grade 12','12-ABM-A','2024-06-11','2024-2025','1st Semester','Enrolled'),
      ('2024-0005','Patricia Lim','Grade 11','11-HUMSS-A','2024-06-11','2024-2025','1st Semester','Enrolled'),
      ('2024-0006','Ramon Mendoza','Grade 10','10-B','2024-06-12','2024-2025','1st Semester','Enrolled'),
      ('2024-0007','Sophia Tan','Grade 8','8-A','2024-06-12','2024-2025','1st Semester','Dropped'),
      ('2024-0009','Isabella Cruz','Grade 7','7-A','2024-06-13','2024-2025','1st Semester','Enrolled'),
      ('2024-0010','Daniel Aquino','Grade 11','11-ICT-A','2024-06-13','2024-2025','1st Semester','Transferred')
    ON CONFLICT (student_id, academic_year, semester) DO NOTHING
  `);
})();

// Middleware: wait for tables to be ready; return 503 if init failed
let initError: Error | null = null;
initPromise.catch((err: Error) => {
  initError = err;
  console.error("core init error:", err.message);
});

router.use((_req: Request, res: Response, next: NextFunction) => {
  if (initError) {
    res.status(503).json({ error: "Service unavailable: DB initialization failed", detail: initError.message });
    return;
  }
  initPromise.then(() => next()).catch((err: Error) => {
    res.status(503).json({ error: "Service unavailable: DB initialization failed", detail: (err as Error).message });
  });
});

// ─── Helper to generate next student ID (advisory lock prevents duplicates) ──
async function nextStudentId(client: Awaited<ReturnType<typeof pool.connect>>): Promise<string> {
  const year = new Date().getFullYear();
  // Advisory lock scoped to student_id generation; released at end of transaction
  await client.query("SELECT pg_advisory_xact_lock(hashtext('student_id_seq'))");
  const { rows } = await client.query(
    "SELECT student_id FROM students WHERE student_id LIKE $1 ORDER BY student_id DESC LIMIT 1",
    [`${year}-%`]
  );
  if (rows.length === 0) return `${year}-0001`;
  const last = parseInt(rows[0].student_id.split("-")[1], 10);
  return `${year}-${String(last + 1).padStart(4, "0")}`;
}

// ─── Students ────────────────────────────────────────────────────────────────

router.get("/students", async (req: Request, res: Response) => {
  const { search, grade, status } = req.query as Record<string, string>;
  const conditions: string[] = [];
  const params: unknown[] = [];
  let i = 1;

  if (search) {
    conditions.push(`(
      LOWER(first_name || ' ' || last_name) LIKE $${i} OR
      student_id ILIKE $${i} OR
      LOWER(section) LIKE $${i}
    )`);
    params.push(`%${search.toLowerCase()}%`);
    i++;
  }
  if (grade && grade !== "All Grades") {
    conditions.push(`grade_level = $${i++}`);
    params.push(grade);
  }
  if (status && status !== "All Status") {
    conditions.push(`status = $${i++}`);
    params.push(status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `SELECT * FROM students ${where} ORDER BY created_at DESC, id DESC`,
    params
  );
  res.json({ students: rows });
});

router.post("/students", async (req: Request, res: Response) => {
  const {
    firstName, lastName, gradeLevel, section, gender, status,
    email, contactNumber, dateOfBirth, address, guardianName,
  } = req.body ?? {};

  if (!firstName || !lastName || !gradeLevel || !section || !gender) {
    res.status(400).json({ error: "firstName, lastName, gradeLevel, section, and gender are required" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const studentId = await nextStudentId(client);
    const { rows } = await client.query(
      `INSERT INTO students (student_id, first_name, last_name, grade_level, section, gender, status, email, contact_number, date_of_birth, address, guardian_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [studentId, firstName, lastName, gradeLevel, section, gender, status ?? "Active",
        email ?? null, contactNumber ?? null, dateOfBirth ?? null, address ?? null, guardianName ?? null]
    );
    await client.query("COMMIT");
    res.status(201).json({ student: rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

// ─── Sections ────────────────────────────────────────────────────────────────

router.get("/sections", async (req: Request, res: Response) => {
  const { search, grade } = req.query as Record<string, string>;
  const conditions: string[] = [];
  const params: unknown[] = [];
  let i = 1;

  if (search) {
    conditions.push(`(
      LOWER(section_name) LIKE $${i} OR
      LOWER(adviser) LIKE $${i} OR
      LOWER(room) LIKE $${i}
    )`);
    params.push(`%${search.toLowerCase()}%`);
    i++;
  }
  if (grade && grade !== "All Grades") {
    conditions.push(`grade_level = $${i++}`);
    params.push(grade);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `SELECT * FROM sections ${where} ORDER BY grade_level, section_name`,
    params
  );
  res.json({ sections: rows });
});

router.post("/sections", async (req: Request, res: Response) => {
  const { sectionName, gradeLevel, adviser, room, capacity, schedule, status } = req.body ?? {};

  if (!sectionName || !gradeLevel || !adviser || !room) {
    res.status(400).json({ error: "sectionName, gradeLevel, adviser, and room are required" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO sections (section_name, grade_level, adviser, room, capacity, enrolled, schedule, status)
       VALUES ($1,$2,$3,$4,$5,0,$6,$7) RETURNING *`,
      [sectionName, gradeLevel, adviser, room, capacity ?? 40, schedule ?? null, status ?? "Active"]
    );
    res.status(201).json({ section: rows[0] });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "A section with that name already exists" });
      return;
    }
    throw err;
  }
});

router.patch("/sections/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { sectionName, gradeLevel, adviser, room, capacity, schedule, status } = req.body ?? {};

  const { rows: existing } = await pool.query("SELECT * FROM sections WHERE id=$1", [id]);
  if (existing.length === 0) { res.status(404).json({ error: "Section not found" }); return; }
  const s = existing[0];

  try {
    const { rows } = await pool.query(
      `UPDATE sections SET
        section_name=$1, grade_level=$2, adviser=$3, room=$4,
        capacity=$5, schedule=$6, status=$7
       WHERE id=$8 RETURNING *`,
      [
        sectionName ?? s.section_name,
        gradeLevel ?? s.grade_level,
        adviser ?? s.adviser,
        room ?? s.room,
        capacity ?? s.capacity,
        schedule ?? s.schedule,
        status ?? s.status,
        id,
      ]
    );
    res.json({ section: rows[0] });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "A section with that name already exists" });
      return;
    }
    throw err;
  }
});

// ─── Academic Years ───────────────────────────────────────────────────────────

router.get("/academic-years", async (_req: Request, res: Response) => {
  const { rows } = await pool.query(
    "SELECT * FROM academic_years ORDER BY year DESC, semester"
  );
  res.json({ academicYears: rows });
});

router.post("/academic-years", async (req: Request, res: Response) => {
  const { year, semester, startDate, endDate, enrollmentStart, enrollmentEnd, status } = req.body ?? {};

  if (!year || !semester) {
    res.status(400).json({ error: "year and semester are required" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO academic_years (year, semester, start_date, end_date, enrollment_start, enrollment_end, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [year, semester, startDate ?? null, endDate ?? null, enrollmentStart ?? null, enrollmentEnd ?? null, status ?? "Upcoming"]
    );
    res.status(201).json({ academicYear: rows[0] });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "23505") {
      res.status(409).json({ error: "An academic year with that year and semester already exists" });
      return;
    }
    throw err;
  }
});

// ─── Enrollment Requests ──────────────────────────────────────────────────────

router.get("/enrollment-requests", async (req: Request, res: Response) => {
  const { search, grade, status } = req.query as Record<string, string>;
  const conditions: string[] = [];
  const params: unknown[] = [];
  let i = 1;

  if (search) {
    conditions.push(`(
      LOWER(student_name) LIKE $${i} OR
      LOWER(reference_no) LIKE $${i}
    )`);
    params.push(`%${search.toLowerCase()}%`);
    i++;
  }
  if (grade && grade !== "All Grades") {
    conditions.push(`grade_level = $${i++}`);
    params.push(grade);
  }
  if (status && status !== "All Status") {
    conditions.push(`status = $${i++}`);
    params.push(status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `SELECT * FROM enrollment_requests ${where} ORDER BY submitted_date DESC, id DESC`,
    params
  );
  res.json({ requests: rows });
});

router.patch("/enrollment-requests/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { status, remarks } = req.body ?? {};
  const VALID = ["Pending", "Approved", "Rejected", "For Review"];

  if (!status || !VALID.includes(status)) {
    res.status(400).json({ error: `status must be one of: ${VALID.join(", ")}` });
    return;
  }

  const { rows: existing } = await pool.query("SELECT id FROM enrollment_requests WHERE id=$1", [id]);
  if (existing.length === 0) { res.status(404).json({ error: "Request not found" }); return; }

  const { rows } = await pool.query(
    "UPDATE enrollment_requests SET status=$1, remarks=COALESCE($2, remarks) WHERE id=$3 RETURNING *",
    [status, remarks ?? null, id]
  );
  res.json({ request: rows[0] });
});

// ─── Enrolled Students ────────────────────────────────────────────────────────

router.get("/enrolled-students", async (req: Request, res: Response) => {
  const { search, grade, status, semester } = req.query as Record<string, string>;
  const conditions: string[] = [];
  const params: unknown[] = [];
  let i = 1;

  if (search) {
    conditions.push(`(
      LOWER(student_name) LIKE $${i} OR
      student_id ILIKE $${i} OR
      LOWER(section) LIKE $${i}
    )`);
    params.push(`%${search.toLowerCase()}%`);
    i++;
  }
  if (grade && grade !== "All Grades") {
    conditions.push(`grade_level = $${i++}`);
    params.push(grade);
  }
  if (status && status !== "All Status") {
    conditions.push(`status = $${i++}`);
    params.push(status);
  }
  if (semester && semester !== "All Semesters") {
    conditions.push(`semester = $${i++}`);
    params.push(semester);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `SELECT * FROM enrolled_students ${where} ORDER BY enrolled_date DESC, id DESC`,
    params
  );
  res.json({ enrolledStudents: rows });
});

// ─── Dashboard Summary ────────────────────────────────────────────────────────
// Returns aggregated counts across all core tables for the dashboard banner.

router.get("/dashboard-summary", async (_req: Request, res: Response) => {
  const [studentsRes, sectionsRes, enrolledRes, activeYearRes] = await Promise.all([
    pool.query("SELECT COUNT(*) FROM students"),
    pool.query("SELECT COUNT(*) FROM sections WHERE status = 'Active'"),
    pool.query("SELECT COUNT(*) FROM enrolled_students WHERE status = 'Enrolled'"),
    pool.query("SELECT year, semester FROM academic_years WHERE status = 'Active' LIMIT 1"),
  ]);

  res.json({
    totalStudents: parseInt(studentsRes.rows[0].count, 10),
    totalSections: parseInt(sectionsRes.rows[0].count, 10),
    totalEnrolled: parseInt(enrolledRes.rows[0].count, 10),
    activeYear: activeYearRes.rows[0] ?? null,
  });
});

// ─── Reports Summary ──────────────────────────────────────────────────────────
// Returns per-grade enrollment stats for the Reports page.

router.get("/reports-summary", async (_req: Request, res: Response) => {
  const [sectionsRes, studentsRes, enrolledRes, requestsRes] = await Promise.all([
    pool.query(`
      SELECT grade_level,
             COUNT(*) AS section_count,
             SUM(capacity) AS capacity
      FROM sections
      GROUP BY grade_level
    `),
    pool.query(`
      SELECT grade_level, COUNT(*) AS student_count
      FROM students
      GROUP BY grade_level
    `),
    pool.query(`
      SELECT grade_level, COUNT(*) AS enrolled_count
      FROM enrolled_students
      WHERE status = 'Enrolled'
      GROUP BY grade_level
    `),
    pool.query(`
      SELECT status, COUNT(*) AS count
      FROM enrollment_requests
      GROUP BY status
    `),
  ]);

  const grades = ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

  const sectionMap = Object.fromEntries(sectionsRes.rows.map((r) => [r.grade_level, { sections: parseInt(r.section_count, 10), capacity: parseInt(r.capacity, 10) }]));
  const studentMap = Object.fromEntries(studentsRes.rows.map((r) => [r.grade_level, parseInt(r.student_count, 10)]));
  const enrolledMap = Object.fromEntries(enrolledRes.rows.map((r) => [r.grade_level, parseInt(r.enrolled_count, 10)]));
  const requestMap = Object.fromEntries(requestsRes.rows.map((r) => [r.status, parseInt(r.count, 10)]));

  const byGrade = grades.map((grade) => ({
    grade,
    sections: sectionMap[grade]?.sections ?? 0,
    capacity: sectionMap[grade]?.capacity ?? 0,
    totalStudents: studentMap[grade] ?? 0,
    enrolled: enrolledMap[grade] ?? 0,
  }));

  const requestsByStatus = ["Pending", "Approved", "Rejected", "For Review"].map((status) => ({
    status,
    count: requestMap[status] ?? 0,
  }));

  // All-sections detail for the bottom table
  const { rows: allSections } = await pool.query(
    "SELECT * FROM sections ORDER BY grade_level, section_name"
  );

  res.json({ byGrade, requestsByStatus, allSections });
});

export default router;
