import { api } from "../../../app/config/axios.config";
import type { Project } from "../../projects/services/projects.service";

export interface AdminProjectProgressStatus {
  completedPhaseCount: number;
  totalPhases: number;
  latestSubmittedPhase: number;
  hasAnySubmission: boolean;
  isFullyCompleted: boolean;
  finalReport: {
    id: number;
    phase: number;
    documentName: string;
    documentUrl: string | null;
    createdAt?: string;
  } | null;
}

export interface AdminProject extends Project {
  progressStatus?: AdminProjectProgressStatus;
}

export interface AdminGuideActivity {
  id: number;
  fullName: string;
  departmentName: string;
  username: string;
  isActive: boolean;
  maxProjects: number;
  assignedProjects: number;
  remainingCapacity: number;
}

export interface AdminStudentActivity {
  id: number;
  username: string;
  fullName: string;
  class?: string;
  division?: string;
  rollNumber?: string;
  projectCount: number;
  isAssigned: boolean;
}

export interface AdminAllocationAlert {
  projectId: number;
  projectTitle: string;
  issueCode: string;
  message: string;
  creatorName: string;
  preferredGuideName: string | null;
}

export interface TrackedProgressReport {
  id: number;
  projectId: number;
  studentId: number;
  guideId: number;
  phase: number;
  title: string;
  summary: string;
  documentName: string;
  documentUrl: string | null;
  status: "pending" | "needs_changes" | "completed";
  guideRemark: string | null;
  reviewedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TrackedProjectPhase {
  phase: number;
  status: "pending" | "needs_changes" | "completed" | "not_started";
  report: TrackedProgressReport | null;
}

export interface TrackedProject extends Omit<Project, "progressReports"> {
  allocationIssue?: {
    code: string;
    message: string;
  } | null;
  progressReports: TrackedProgressReport[];
  phases: TrackedProjectPhase[];
 }

export interface AdminOverview {
  summary: {
    totalProjects: number;
    allocatedProjects: number;
    unallocatedProjects: number;
    activeGuides: number;
    totalGuideActivities: number;
    totalStudentActivities: number;
  };
  projects: AdminProject[];
  guideActivity: AdminGuideActivity[];
  studentActivity: AdminStudentActivity[];
  allocationAlerts: AdminAllocationAlert[];
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const { data } = await api.get("/projects/admin-overview");
  return data?.data;
}

export async function manuallyAssignGuideToProject(
  projectId: number,
  guideId: number
): Promise<Project> {
  const { data } = await api.patch(`/projects/${projectId}/assign-guide`, { guideId });
  return data?.data;
}

export async function fetchProjectByCode(projectCode: string): Promise<TrackedProject> {
  const { data } = await api.get(`/projects/track/${encodeURIComponent(projectCode)}`);
  return data?.data;
}
