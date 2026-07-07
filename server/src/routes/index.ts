import { Router } from "express";
import auth from "../controllers/auth";
import resume from "../controllers/resume";
import job from "../controllers/job";
import application from "../controllers/application";
import analytics from "../controllers/analytics";
import settings from "../controllers/settings";
import queue from "../controllers/queue";

const router = Router();

router.use("/auth", auth);
router.use("/resume", resume);
router.use("/job", job);
router.use("/application", application);
router.use("/analytics", analytics);
router.use("/settings", settings);
router.use("/queue", queue);

export default router;
