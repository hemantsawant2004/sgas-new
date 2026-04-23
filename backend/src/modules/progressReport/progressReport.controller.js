"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewProgressReportController = exports.getGuideProgressReportsController = exports.createProgressReportController = exports.getStudentProgressReportsController = void 0;
const progressReport_dto_1 = require("./progressReport.dto");
const progressReport_service_1 = require("./progressReport.service");
const getStudentProgressReportsController = async (req, res) => {
    try {
        const data = await (0, progressReport_service_1.getStudentProgressReportsService)(req.user);
        res.json({ success: true, data });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.getStudentProgressReportsController = getStudentProgressReportsController;
const createProgressReportController = async (req, res) => {
    try {
        const payload = progressReport_dto_1.createProgressReportSchema.parse(req.body);
        const data = await (0, progressReport_service_1.createProgressReportService)(req.user, payload);
        res.status(201).json({
            success: true,
            message: "Progress report submitted successfully.",
            data,
        });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.createProgressReportController = createProgressReportController;
const getGuideProgressReportsController = async (req, res) => {
    try {
        const data = await (0, progressReport_service_1.getGuideProgressReportsService)(req.user);
        res.json({ success: true, data });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.getGuideProgressReportsController = getGuideProgressReportsController;
const reviewProgressReportController = async (req, res) => {
    try {
        const reportId = Number(req.params.reportId);
        const payload = progressReport_dto_1.reviewProgressReportSchema.parse(req.body);
        const data = await (0, progressReport_service_1.reviewProgressReportService)(req.user, reportId, payload);
        res.json({
            success: true,
            message: "Progress report reviewed successfully.",
            data,
        });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.reviewProgressReportController = reviewProgressReportController;
