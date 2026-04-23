import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import { requireRole } from "../../middlewares/requireRole";
import {
  submitProjectController,
  getActiveGuidesController,
  getStudentsController,
  getGuideProjectsController,
  getMyProjectsController,
  getAdminOverviewController,
  getProjectByCodeController,
  manuallyAssignGuideToProjectController,
  deleteProjectController,
  populateMissingProjectCodesController,
} from "./project.controller";

const projectRoutes = Router();

projectRoutes.use(requireAuth);

// Named routes (specific) must come BEFORE generic parametrized routes
projectRoutes.get("/guides", requireRole(["student"]), getActiveGuidesController);//to get all active guides to select in preferred guide 
projectRoutes.get("/students", requireRole(["student"]), getStudentsController);//to get all students list while submitting project and to create grp members
projectRoutes.get("/my-projects", requireRole(["student"]), getMyProjectsController);//student can see their submitted projects
projectRoutes.get("/guide-projects", requireRole(["guide"]), getGuideProjectsController);//for guide to see allocated projects to them
projectRoutes.get("/admin-overview", requireRole(["admin"]), getAdminOverviewController);//admin can monitor all project activity
projectRoutes.get("/populate-codes", requireRole(["admin"]), populateMissingProjectCodesController);//populate missing project codes (admin only - run once)
projectRoutes.get("/track/:projectCode", getProjectByCodeController); // anyone can track a project by code

// Generic parametrized routes (less specific) come AFTER specific routes
projectRoutes.post("/", requireRole(["student"]), submitProjectController);//for students to creatr or submit the project
projectRoutes.patch(
  "/:projectId/assign-guide",
  requireRole(["admin"]),
  manuallyAssignGuideToProjectController
);
projectRoutes.delete(
  "/:projectId",
  requireRole(["admin", "guide"]),
  deleteProjectController
);

export default projectRoutes;
