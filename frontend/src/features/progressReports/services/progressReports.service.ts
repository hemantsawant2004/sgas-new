import { api } from "../../../app/config/axios.config";

export type ProgressReportStatus = "pending" | "needs_changes" | "completed";

export interface ProgressReport {
  id: number;
  projectId: number;
  studentId: number;
  guideId: number;
  phase: number;
  title: string;
  summary: string;
  documentName: string;
  documentUrl: string;
  status: ProgressReportStatus;
  guideRemark: string | null;
  reviewedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProgressPhase {
  phase: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  report: ProgressReport | null;
}

export interface StudentProgressReportOverview {
  project: {
    id: number;
    title: string;
    guideId: number | null;
    assignedGuide: {
      id: number;
      fullName: string;
    } | null;
  } | null;
  phases: ProgressPhase[];
  nextPhase: number | null;
  isCompleted: boolean;
}

export interface GuideProgressReportProject {
  id: number;
  title: string;
  creator: {
    id: number;
    username: string;
    given_name?: string;
  } | null;
  phases: ProgressPhase[];
  pendingReviewCount: number;
  isCompleted: boolean;
}

export interface CreateProgressReportPayload {
  projectId: number;
  phase: number;
  title: string;
  summary: string;
  documentName: string;
  documentData: string;
}

export async function fetchStudentProgressReports(): Promise<StudentProgressReportOverview> {
  const { data } = await api.get("/progress-reports/student");
  return data?.data;
}

export async function createProgressReport(
  payload: CreateProgressReportPayload
): Promise<ProgressReport> {
  const { data } = await api.post("/progress-reports/student", payload);
  return data?.data;
}

export async function fetchGuideProgressReports(): Promise<GuideProgressReportProject[]> {
  const { data } = await api.get("/progress-reports/guide");
  return data?.data ?? [];
}

export async function reviewProgressReport({
  reportId,
  remark,
  status,
}: {
  reportId: number;
  remark: string;
  status: "needs_changes" | "completed";
}): Promise<ProgressReport> {
  const { data } = await api.patch(`/progress-reports/${reportId}/review`, { remark, status });
  return data?.data;
}

export function getAbsoluteUploadUrl(documentUrl: string) {
  if (/^https?:\/\//i.test(documentUrl)) {
    return documentUrl;
  }

  const apiBase = api.defaults.baseURL ?? "";
  const origin = apiBase.replace(/\/api\/?$/, "");
  return `${origin}${documentUrl}`;
}

export async function fileToPdfDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Failed to read PDF file."));
        return;
      }

      resolve(result);
    };

    reader.onerror = () => reject(new Error("Failed to read PDF file."));
    reader.readAsDataURL(file);
  });
}
