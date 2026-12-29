import { Router } from "express";
import {
  getAdminDashboardHandler,
  getAdminSessionHandler,
} from "../controllers/admin.controller";
import { authenticate, csrfOriginGuard, requireRole } from "../middleware/auth";

const adminRouter = Router();

// Every admin endpoint independently enforces JWT auth + admin/staff RBAC and origin checks.
adminRouter.use(authenticate, requireRole("admin", "staff"), csrfOriginGuard);

adminRouter.get("/session", getAdminSessionHandler);
adminRouter.get("/dashboard", getAdminDashboardHandler);

export { adminRouter };
