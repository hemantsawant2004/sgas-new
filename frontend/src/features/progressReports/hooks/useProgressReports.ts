import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProgressReport,
  fetchGuideProgressReports,
  fetchStudentProgressReports,
  reviewProgressReport,
  type CreateProgressReportPayload,
} from "../services/progressReports.service";

export function useStudentProgressReports() {
  return useQuery({
    queryKey: ["student-progress-reports"],
    queryFn: fetchStudentProgressReports,
  });
}

export function useCreateProgressReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProgressReportPayload) =>
      createProgressReport(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-progress-reports"] });
      queryClient.invalidateQueries({ queryKey: ["guide-progress-reports"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useGuideProgressReports() {
  return useQuery({
    queryKey: ["guide-progress-reports"],
    queryFn: fetchGuideProgressReports,
  });
}

export function useReviewProgressReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reportId,
      remark,
      status,
    }: {
      reportId: number;
      remark: string;
      status: "needs_changes" | "completed";
    }) => reviewProgressReport({ reportId, remark, status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-progress-reports"] });
      queryClient.invalidateQueries({ queryKey: ["guide-progress-reports"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
