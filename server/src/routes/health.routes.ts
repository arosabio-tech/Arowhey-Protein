import { Router } from "express";
import {
  healthCheck,
  livenessCheck,
  readinessCheck,
} from "../controllers/health.controller";

const healthRouter = Router();

healthRouter.get("/", healthCheck);
healthRouter.get("/live", livenessCheck);
healthRouter.get("/ready", readinessCheck);

export { healthRouter };
