import fs from "fs/promises";
import path from "path";
import { Op } from "sequelize";
import { AuthUser } from "../../types/express";
import { Project } from "../projects/project.model";
import { ProjectMember } from "../projects/projectMember.model";
import { Guide } from "../Guide/guide.model";
import { ProgressReport } from "./progressReport.model";
import {
  CreateProgressReportDto,
  getPdfBufferFromDataUrl,
  ReviewProgressReportDto,
} from "./progressReport.dto";
import {
  createNotificationsForUsers,
  resolveGuideNotificationUserIds,
} from "../notifications/notification.service";

const MAX_PHASE = 5;
const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads", "progress-reports");

const ensureUploadDirectory = async () => {
  await fs.mkdir(UPLOAD_ROOT, { recursive: true });
};

const sanitizeFileName = (value: string) =>
  value.replace(/[^a-zA-Z0-9._-]/g, "_");

const removeFileIfExists = async (filePath: string) => {
  try {
    await fs.unlink(filePath);
  } catch (error: any) {
    if (error?.code !== "ENOENT") {
      throw error;
    }
  }
};

const getReportDocumentUrl = (documentPath: string) =>
  `/${documentPath.replace(/\\/g, "/")}`;

const getProjectStudentUserIds = async (projectId: number, creatorId: number) => {
  const members = await ProjectMember.findAll({
    where: { projectId },
    attributes: ["studentId"],
  });

  return [...new Set([creatorId, ...members.map((member) => member.studentId)])];
};

const getStudentProject = async (studentId: number, projectId?: number) => {
  const ownedProject = await Project.findOne({
    where: projectId ? { id: projectId, studentId } : { studentId },
    include: [
      { association: "assignedGuide", attributes: ["id", "fullName"] },
      { association: "creator", attributes: ["id", "username", "given_name"] },
    ],
  });

  if (ownedProject) {
    return ownedProject;
  }

  if (!projectId) {
    const memberProject = await ProjectMember.findOne({
      where: { studentId },
      order: [["projectId", "ASC"]],
    });

    if (!memberProject) {
      return null;
    }

    return Project.findByPk((memberProject as any).projectId, {
      include: [
        { association: "assignedGuide", attributes: ["id", "fullName"] },
        { association: "creator", attributes: ["id", "username", "given_name"] },
      ],
    });
  }

  const memberRecord = await ProjectMember.findOne({
    where: { studentId, projectId },
  });

  if (!memberRecord) {
    throw new Error("Project not found for the logged-in student.");
  }

  return Project.findByPk(projectId, {
    include: [
      { association: "assignedGuide", attributes: ["id", "fullName"] },
      { association: "creator", attributes: ["id", "username", "given_name"] },
    ],
  });
};

const toProgressReportResponse = (report: any) => ({
  id: report.id,
  projectId: report.projectId,
  studentId: report.studentId,
  guideId: report.guideId,
  phase: report.phase,
  title: report.title,
  summary: report.summary,
  documentName: report.documentName,
  documentUrl: getReportDocumentUrl(report.documentPath),
  status: report.status,
  guideRemark: report.guideRemark,
  reviewedAt: report.reviewedAt,
  createdAt: report.createdAt,
  updatedAt: report.updatedAt,
});

const buildPhaseState = (reports: any[]) => {
  let previousPhaseCompleted = true;

  return Array.from({ length: MAX_PHASE }, (_, index) => {
    const phase = index + 1;
    const report = reports.find((entry) => entry.phase === phase) ?? null;
    const isUnlocked = phase === 1 ? true : previousPhaseCompleted;
    const isCompleted = report?.status === "completed";

    previousPhaseCompleted = Boolean(isCompleted);

    return {
      phase,
      isUnlocked,
      isCompleted,
      report: report ? toProgressReportResponse(report) : null,
    };
  });
};

const getNextPhase = (phases: ReturnType<typeof buildPhaseState>) => {
  const pendingPhase = phases.find(
    (phase) =>
      phase.isUnlocked &&
      (!phase.report || phase.report.status === "needs_changes")
  );
  return pendingPhase?.phase ?? null;
};

const isProjectFullyCompleted = (phases: ReturnType<typeof buildPhaseState>) =>
  phases.every((phase) => phase.report?.status === "completed");

export const getStudentProgressReportsService = async (authUser: AuthUser) => {
  const project = await getStudentProject(authUser.id);

  if (!project) {
    return {
      project: null,
      phases: buildPhaseState([]),
      nextPhase: 1,
    };
  }

  const reports = await ProgressReport.findAll({
    where: { projectId: project.id },
    order: [["phase", "ASC"]],
  });

  const phases = buildPhaseState(reports);
  const isCompleted = isProjectFullyCompleted(phases);

  return {
    project: {
      id: project.id,
      title: (project as any).title,
      guideId: (project as any).guideId,
      assignedGuide: (project as any).assignedGuide
        ? {
            id: (project as any).assignedGuide.id,
            fullName: (project as any).assignedGuide.fullName,
          }
        : null,
    },
    phases,
    nextPhase: isCompleted ? null : getNextPhase(phases),
    isCompleted,
  };
};

export const createProgressReportService = async (
  authUser: AuthUser,
  payload: CreateProgressReportDto
) => {
  const project = await getStudentProject(authUser.id, payload.projectId);

  if (!project) {
    throw new Error("Project not found for the logged-in student.");
  }

  const guideId = (project as any).guideId as number | null;

  if (!guideId) {
    throw new Error("A guide must be assigned before submitting a progress report.");
  }

  const existingReports = await ProgressReport.findAll({
    where: { projectId: project.id },
    order: [["phase", "ASC"]],
  });

  const phaseState = buildPhaseState(existingReports);

  if (isProjectFullyCompleted(phaseState)) {
    throw new Error("This project is already completed. No more progress reports can be submitted.");
  }

  const existingSamePhase = existingReports.find(
    (report) => report.phase === payload.phase
  );

  if (existingSamePhase && existingSamePhase.status !== "needs_changes") {
    throw new Error(`Phase ${payload.phase} report has already been submitted.`);
  }

  if (payload.phase > 1) {
    const previousPhaseReport = existingReports.find(
      (report) => report.phase === payload.phase - 1
    );

    if (!previousPhaseReport || previousPhaseReport.status !== "completed") {
      throw new Error(
        `Phase ${payload.phase} can be submitted only after phase ${
          payload.phase - 1
        } is completed.`
      );
    }
  }

  const pdfBuffer = getPdfBufferFromDataUrl(payload.documentData);
  const assignedGuide = await Guide.findByPk(guideId, {
    attributes: ["id", "fullName", "userId", "username"],
  });

  if (!assignedGuide) {
    throw new Error("Assigned guide profile not found.");
  }

  await ensureUploadDirectory();

  const safeName = sanitizeFileName(payload.documentName);
  const fileName = `project-${project.id}-phase-${payload.phase}-${Date.now()}-${safeName}`;
  const relativePath = path.join("uploads", "progress-reports", fileName);
  const absolutePath = path.resolve(process.cwd(), relativePath);

  await fs.writeFile(absolutePath, pdfBuffer);

  let report: ProgressReport;

  if (existingSamePhase?.status === "needs_changes") {
    await removeFileIfExists(path.resolve(process.cwd(), existingSamePhase.documentPath));

    existingSamePhase.title = payload.title;
    existingSamePhase.summary = payload.summary;
    existingSamePhase.documentName = payload.documentName;
    existingSamePhase.documentPath = relativePath;
    existingSamePhase.studentId = authUser.id;
    existingSamePhase.status = "pending";
    existingSamePhase.reviewedAt = null;
    await existingSamePhase.save();
    report = existingSamePhase;
  } else {
    report = await ProgressReport.create({
      projectId: project.id,
      studentId: authUser.id,
      guideId,
      phase: payload.phase,
      title: payload.title,
      summary: payload.summary,
      documentName: payload.documentName,
      documentPath: relativePath,
    });
  }

  const guideRecipientIds = await resolveGuideNotificationUserIds([
    {
      userId: (assignedGuide as any).userId,
      username: (assignedGuide as any).username,
    },
  ]);

  await createNotificationsForUsers(guideRecipientIds, {
    category: "progress_report_submitted",
    title: "Progress report received",
    message: `Phase ${payload.phase} report for "${(project as any).title}" is ready for your review.`,
  });

  return {
    ...toProgressReportResponse(report),
    guide: {
      id: assignedGuide.id,
      fullName: (assignedGuide as any).fullName,
    },
  };
};

export const getGuideProgressReportsService = async (authUser: AuthUser) => {
  const guide = await Guide.findOne({
    where: {
      [Op.or]: [{ userId: authUser.id }, { username: authUser.username }],
    },
    attributes: ["id", "fullName"],
  });

  if (!guide) {
    throw new Error("Guide profile not found for the logged-in user.");
  }

  const projects = await Project.findAll({
    where: { guideId: guide.id },
    include: [{ association: "creator", attributes: ["id", "username", "given_name"] }],
    order: [["createdAt", "DESC"]],
  });

  const projectIds = projects.map((project) => project.id);
  const reports = projectIds.length
    ? await ProgressReport.findAll({
        where: { projectId: projectIds },
        order: [
          ["projectId", "ASC"],
          ["phase", "ASC"],
        ],
      })
    : [];

  return projects.map((project: any) => {
    const projectReports = reports.filter((report) => report.projectId === project.id);
    const phases = buildPhaseState(projectReports);
    const isCompleted = isProjectFullyCompleted(phases);

    return {
      id: project.id,
      title: project.title,
      creator: project.creator
        ? {
            id: project.creator.id,
            username: project.creator.username,
            given_name: project.creator.given_name,
          }
        : null,
      phases,
      pendingReviewCount: projectReports.filter(
        (report) => report.status === "pending"
      ).length,
      isCompleted,
    };
  });
};

export const reviewProgressReportService = async (
  authUser: AuthUser,
  reportId: number,
  payload: ReviewProgressReportDto
) => {
  const guide = await Guide.findOne({
    where: {
      [Op.or]: [{ userId: authUser.id }, { username: authUser.username }],
    },
    attributes: ["id"],
  });

  if (!guide) {
    throw new Error("Guide profile not found for the logged-in user.");
  }

  const report = await ProgressReport.findByPk(reportId);

  if (!report) {
    throw new Error("Progress report not found.");
  }

  if (report.guideId !== guide.id) {
    throw new Error("You can review only reports assigned to you.");
  }

  if (report.status === "completed" && payload.status === "completed") {
    throw new Error("This progress report has already been reviewed.");
  }

  report.status = payload.status;
  report.guideRemark = payload.remark;
  report.reviewedAt = new Date();
  await report.save();

  const project = await Project.findByPk(report.projectId, {
    attributes: ["id", "title", "studentId"],
  });

  if (!project) {
    throw new Error("Project not found for this progress report.");
  }

  const studentUserIds = await getProjectStudentUserIds(
    project.id,
    (project as any).studentId as number
  );

  if (payload.remark?.trim()) {
    await createNotificationsForUsers(studentUserIds, {
      category: "progress_report_reviewed",
      title: "Guide remark received",
      message: `Your guide reviewed phase ${report.phase} for "${(project as any).title}" and added a remark.`,
    });
  }

  if (payload.status === "completed" && report.phase === MAX_PHASE) {
    await createNotificationsForUsers([authUser.id], {
      category: "project_completed",
      title: "A project is completed",
      message: `"${(project as any).title}" has completed all progress report phases.`,
    });

    await createNotificationsForUsers(studentUserIds, {
      category: "project_completed",
      title: "Your project is completed",
      message: `"${(project as any).title}" has been marked as completed.`,
    });
  }

  return toProgressReportResponse(report);
};
