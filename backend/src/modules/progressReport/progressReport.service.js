"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewProgressReportService = exports.getGuideProgressReportsService = exports.createProgressReportService = exports.getStudentProgressReportsService = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const sequelize_1 = require("sequelize");
const project_model_1 = require("../projects/project.model");
const projectMember_model_1 = require("../projects/projectMember.model");
const guide_model_1 = require("../Guide/guide.model");
const progressReport_model_1 = require("./progressReport.model");
const progressReport_dto_1 = require("./progressReport.dto");
const MAX_PHASE = 5;
const UPLOAD_ROOT = path_1.default.resolve(process.cwd(), "uploads", "progress-reports");
const ensureUploadDirectory = async () => {
    await promises_1.default.mkdir(UPLOAD_ROOT, { recursive: true });
};
const sanitizeFileName = (value) => value.replace(/[^a-zA-Z0-9._-]/g, "_");
const removeFileIfExists = async (filePath) => {
    try {
        await promises_1.default.unlink(filePath);
    }
    catch (error) {
        if (error?.code !== "ENOENT") {
            throw error;
        }
    }
};
const getReportDocumentUrl = (documentPath) => `/${documentPath.replace(/\\/g, "/")}`;
const getStudentProject = async (studentId, projectId) => {
    const ownedProject = await project_model_1.Project.findOne({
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
        const memberProject = await projectMember_model_1.ProjectMember.findOne({
            where: { studentId },
            order: [["projectId", "ASC"]],
        });
        if (!memberProject) {
            return null;
        }
        return project_model_1.Project.findByPk(memberProject.projectId, {
            include: [
                { association: "assignedGuide", attributes: ["id", "fullName"] },
                { association: "creator", attributes: ["id", "username", "given_name"] },
            ],
        });
    }
    const memberRecord = await projectMember_model_1.ProjectMember.findOne({
        where: { studentId, projectId },
    });
    if (!memberRecord) {
        throw new Error("Project not found for the logged-in student.");
    }
    return project_model_1.Project.findByPk(projectId, {
        include: [
            { association: "assignedGuide", attributes: ["id", "fullName"] },
            { association: "creator", attributes: ["id", "username", "given_name"] },
        ],
    });
};
const toProgressReportResponse = (report) => ({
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
const buildPhaseState = (reports) => {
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
const getNextPhase = (phases) => {
    const pendingPhase = phases.find((phase) => phase.isUnlocked &&
        (!phase.report || phase.report.status === "needs_changes"));
    return pendingPhase?.phase ?? null;
};
const getStudentProgressReportsService = async (authUser) => {
    const project = await getStudentProject(authUser.id);
    if (!project) {
        return {
            project: null,
            phases: buildPhaseState([]),
            nextPhase: 1,
        };
    }
    const reports = await progressReport_model_1.ProgressReport.findAll({
        where: { projectId: project.id },
        order: [["phase", "ASC"]],
    });
    const phases = buildPhaseState(reports);
    return {
        project: {
            id: project.id,
            title: project.title,
            guideId: project.guideId,
            assignedGuide: project.assignedGuide
                ? {
                    id: project.assignedGuide.id,
                    fullName: project.assignedGuide.fullName,
                }
                : null,
        },
        phases,
        nextPhase: getNextPhase(phases),
    };
};
exports.getStudentProgressReportsService = getStudentProgressReportsService;
const createProgressReportService = async (authUser, payload) => {
    const project = await getStudentProject(authUser.id, payload.projectId);
    if (!project) {
        throw new Error("Project not found for the logged-in student.");
    }
    const guideId = project.guideId;
    if (!guideId) {
        throw new Error("A guide must be assigned before submitting a progress report.");
    }
    const existingReports = await progressReport_model_1.ProgressReport.findAll({
        where: { projectId: project.id },
        order: [["phase", "ASC"]],
    });
    const existingSamePhase = existingReports.find((report) => report.phase === payload.phase);
    if (existingSamePhase && existingSamePhase.status !== "needs_changes") {
        throw new Error(`Phase ${payload.phase} report has already been submitted.`);
    }
    if (payload.phase > 1) {
        const previousPhaseReport = existingReports.find((report) => report.phase === payload.phase - 1);
        if (!previousPhaseReport || previousPhaseReport.status !== "completed") {
            throw new Error(`Phase ${payload.phase} can be submitted only after phase ${payload.phase - 1} is completed.`);
        }
    }
    const pdfBuffer = (0, progressReport_dto_1.getPdfBufferFromDataUrl)(payload.documentData);
    const assignedGuide = await guide_model_1.Guide.findByPk(guideId, {
        attributes: ["id", "fullName"],
    });
    if (!assignedGuide) {
        throw new Error("Assigned guide profile not found.");
    }
    await ensureUploadDirectory();
    const safeName = sanitizeFileName(payload.documentName);
    const fileName = `project-${project.id}-phase-${payload.phase}-${Date.now()}-${safeName}`;
    const relativePath = path_1.default.join("uploads", "progress-reports", fileName);
    const absolutePath = path_1.default.resolve(process.cwd(), relativePath);
    await promises_1.default.writeFile(absolutePath, pdfBuffer);
    let report;
    if (existingSamePhase?.status === "needs_changes") {
        await removeFileIfExists(path_1.default.resolve(process.cwd(), existingSamePhase.documentPath));
        existingSamePhase.title = payload.title;
        existingSamePhase.summary = payload.summary;
        existingSamePhase.documentName = payload.documentName;
        existingSamePhase.documentPath = relativePath;
        existingSamePhase.studentId = authUser.id;
        existingSamePhase.status = "pending";
        existingSamePhase.reviewedAt = null;
        await existingSamePhase.save();
        report = existingSamePhase;
    }
    else {
        report = await progressReport_model_1.ProgressReport.create({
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
    return {
        ...toProgressReportResponse(report),
        guide: {
            id: assignedGuide.id,
            fullName: assignedGuide.fullName,
        },
    };
};
exports.createProgressReportService = createProgressReportService;
const getGuideProgressReportsService = async (authUser) => {
    const guide = await guide_model_1.Guide.findOne({
        where: {
            [sequelize_1.Op.or]: [{ userId: authUser.id }, { username: authUser.username }],
        },
        attributes: ["id", "fullName"],
    });
    if (!guide) {
        throw new Error("Guide profile not found for the logged-in user.");
    }
    const projects = await project_model_1.Project.findAll({
        where: { guideId: guide.id },
        include: [{ association: "creator", attributes: ["id", "username", "given_name"] }],
        order: [["createdAt", "DESC"]],
    });
    const projectIds = projects.map((project) => project.id);
    const reports = projectIds.length
        ? await progressReport_model_1.ProgressReport.findAll({
            where: { projectId: projectIds },
            order: [
                ["projectId", "ASC"],
                ["phase", "ASC"],
            ],
        })
        : [];
    return projects.map((project) => {
        const projectReports = reports.filter((report) => report.projectId === project.id);
        const phases = buildPhaseState(projectReports);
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
            pendingReviewCount: projectReports.filter((report) => report.status === "pending").length,
        };
    });
};
exports.getGuideProgressReportsService = getGuideProgressReportsService;
const reviewProgressReportService = async (authUser, reportId, payload) => {
    const guide = await guide_model_1.Guide.findOne({
        where: {
            [sequelize_1.Op.or]: [{ userId: authUser.id }, { username: authUser.username }],
        },
        attributes: ["id"],
    });
    if (!guide) {
        throw new Error("Guide profile not found for the logged-in user.");
    }
    const report = await progressReport_model_1.ProgressReport.findByPk(reportId);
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
    return toProgressReportResponse(report);
};
exports.reviewProgressReportService = reviewProgressReportService;
