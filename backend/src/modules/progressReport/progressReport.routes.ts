import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import { requireRole } from "../../middlewares/requireRole";
import {
  createProgressReportController,
  getGuideProgressReportsController,
  getStudentProgressReportsController,
  reviewProgressReportController,
} from "./progressReport.controller";

const progressReportRoutes = Router();

progressReportRoutes.use(requireAuth);

progressReportRoutes.get(
  "/student",
  requireRole(["student"]),
  getStudentProgressReportsController
);
progressReportRoutes.post(
  "/student",
  requireRole(["student"]),
  createProgressReportController
);
progressReportRoutes.get(
  "/guide",
  requireRole(["guide"]),
  getGuideProgressReportsController
);
progressReportRoutes.patch(
  "/:reportId/review",
  requireRole(["guide"]),
  reviewProgressReportController
);

export default progressReportRoutes;
