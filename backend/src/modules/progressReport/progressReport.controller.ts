import { Request, Response } from "express";
import {
  createProgressReportSchema,
  reviewProgressReportSchema,
} from "./progressReport.dto";
import {
  createProgressReportService,
  getGuideProgressReportsService,
  getStudentProgressReportsService,
  reviewProgressReportService,
} from "./progressReport.service";

export const getStudentProgressReportsController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getStudentProgressReportsService(req.user!);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const createProgressReportController = async (
  req: Request,
  res: Response
) => {
  try {
    const payload = createProgressReportSchema.parse(req.body);
    const data = await createProgressReportService(req.user!, payload);

    res.status(201).json({
      success: true,
      message: "Progress report submitted successfully.",
      data,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getGuideProgressReportsController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getGuideProgressReportsService(req.user!);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const reviewProgressReportController = async (
  req: Request,
  res: Response
) => {
  try {
    const reportId = Number(req.params.reportId);
    const payload = reviewProgressReportSchema.parse(req.body);
    const data = await reviewProgressReportService(req.user!, reportId, payload);

    res.json({
      success: true,
      message: "Progress report reviewed successfully.",
      data,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
