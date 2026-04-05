import { Router, type IRouter } from "express";
import healthRouter from "./health";
import enrollmentsRouter from "./enrollments";
import integrationsRouter from "./integrations";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(enrollmentsRouter);
router.use(integrationsRouter);
router.use(settingsRouter);

export default router;
