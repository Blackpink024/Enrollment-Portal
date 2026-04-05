import { Router } from "express";

const router = Router();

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

router.get("/enrollments", (_req, res) => {
  res.json({ enrollments: mockEnrollments });
});

export default router;
