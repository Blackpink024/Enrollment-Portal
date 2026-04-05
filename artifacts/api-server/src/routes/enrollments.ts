import { Router } from "express";
import { mockEnrollments } from "../lib/mock-enrollments";

const router = Router();

router.get("/enrollments", (_req, res) => {
  const enrollments = mockEnrollments.map((e) => ({
    ...e,
    subjectId: null,
    programId: null,
  }));
  res.json({ enrollments });
});

export default router;
