import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getAbsoluteUploadUrl,
  type ProgressReport,
} from "../../progressReports/services/progressReports.service";
import {
  useGuideProgressReports,
  useReviewProgressReport,
} from "../../progressReports/hooks/useProgressReports";
import { BackButton } from "../../../Components/formcomponents/BackButtonComponent";

export default function GuideProgressReportsPage() {
  const { data: projects = [], isLoading, isError } = useGuideProgressReports();
  const { mutateAsync: reviewReport, isPending } = useReviewProgressReport();
  const { projectId } = useParams<{ projectId: string }>();
  const [remarks, setRemarks] = useState<Record<number, string>>({});
  const [activeReportId, setActiveReportId] = useState<number | null>(null);
  const [localError, setLocalError] = useState("");

  if (isLoading) {
    return <div className="py-16 text-center text-slate-500">Loading progress reports...</div>;
  }

  if (isError) {
    return <div className="py-16 text-center text-red-600">Unable to load guide progress reports.</div>;
  }

  const numericProjectId = Number(projectId);
  const project = projects.find((entry) => entry.id === numericProjectId);

  if (!projectId || Number.isNaN(numericProjectId)) {
    return (
      <div className="py-16 text-center text-red-600">
        Invalid project selected.
      </div>
    );
  }

  if (!project) {
    return (
      <section className="space-y-6">
        <Link
          to="/guide/allocatedprojects"
          className="inline-flex text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          Back to allocated projects
        </Link>
        <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          This project was not found in your allocated projects list.
        </div>
      </section>
    );
  }

  const handleReview = async (report: ProgressReport) => {
    await submitReview(report, "completed");
  };

  const submitReview = async (
    report: ProgressReport,
    status: "needs_changes" | "completed"
  ) => {
    const remark = remarks[report.id]?.trim() ?? "";

    if (!remark) {
      setLocalError("Please add a remark before submitting the review.");
      return;
    }

    setLocalError("");
    setActiveReportId(report.id);

    try {
      await reviewReport({ reportId: report.id, remark, status });
      setRemarks((current) => ({ ...current, [report.id]: "" }));
    } catch (error: any) {
      setLocalError(
        error?.response?.data?.message ?? "Unable to review this progress report."
      );
    } finally {
      setActiveReportId(null);
    }
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="">
          <Link
            to="/guide/allocatedprojects"
            className="inline-flex text-sm font-medium text-blue-600 hover:text-blue-500 mb-5"
          >
            <BackButton/>
          </Link>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Guide</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
            {project.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Review submitted phases, leave remarks, and mark them complete to unlock the next phase for students.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-slate-500 dark:text-slate-400">Pending reviews</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{project.pendingReviewCount}</p>
        </div>
      </div>

      {project.isCompleted ? (
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-5 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
          <p className="text-xs uppercase tracking-[0.25em] text-emerald-600 dark:text-emerald-300">
            Project Completed
          </p>
          <h2 className="mt-2 text-2xl font-semibold">Congrats! This project is completed.</h2>
          <p className="mt-2 text-sm">
            All phases are completed, so no further progress report submissions are allowed for this project.
          </p>
        </div>
      ) : null}

      {localError ? (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200">
          {localError}
        </div>
      ) : null}

      {projects.length ? (
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Student</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {project.creator?.given_name || project.creator?.username || "-"}
              </p>
            </div>

            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {project.pendingReviewCount} pending
            </span>
          </div>

          <div className="mt-6 grid gap-4">
            {project.phases.map((phaseState) => {
              const report = phaseState.report;
              const statusLabel = getGuideStatusLabel(report, phaseState.isUnlocked);
              const statusClassName = getGuideStatusClassName(report, phaseState.isUnlocked);

              return (
                <div
                  key={phaseState.phase}
                  className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                        Phase {phaseState.phase}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                        {report?.title ?? "No submission yet"}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClassName}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {report?.summary ?? "Nothing has been submitted for this phase yet."}
                  </p>

                  {report ? (
                    <div className="mt-5 space-y-4">
                      <a
                        href={getAbsoluteUploadUrl(report.documentUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex text-sm font-medium text-blue-600 hover:text-blue-500"
                      >
                        Open {report.documentName}
                      </a>

                      {report.status === "pending" ? (
                        <div className="grid gap-3">
                          <textarea
                            rows={4}
                            value={remarks[report.id] ?? ""}
                            onChange={(event) =>
                              setRemarks((current) => ({
                                ...current,
                                [report.id]: event.target.value,
                              }))
                            }
                            placeholder="Write your remark for this phase."
                            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                          />
                          <button
                            type="button"
                            disabled={isPending && activeReportId === report.id}
                            onClick={() => submitReview(report, "needs_changes")}
                            className="w-full rounded-2xl border border-rose-200 px-4 py-3 font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/30"
                          >
                            {isPending && activeReportId === report.id
                              ? "Submitting review..."
                              : "Need changes"}
                          </button>
                          <button
                            type="button"
                            disabled={isPending && activeReportId === report.id}
                            onClick={() => handleReview(report)}
                            className="w-full rounded-2xl bg-emerald-500 px-4 py-3 font-medium text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isPending && activeReportId === report.id
                              ? "Submitting review..."
                              : "Complete review"}
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm ${
                            report.status === "completed"
                              ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100"
                              : "bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-100"
                          }`}
                        >
                          <p className="font-medium">
                            {report.status === "completed" ? "Completed with remark" : "Need changes remark"}
                          </p>
                          <p className="mt-1">{report.guideRemark}</p>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </article>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          No progress reports are available for review yet.
        </div>
      )}
    </section>
  );
}

function getGuideStatusLabel(
  report: ProgressReport | null,
  isUnlocked: boolean
) {
  if (report?.status === "completed") return "Completed";
  if (report?.status === "needs_changes") return "Need changes";
  if (report?.status === "pending") return "Needs review";
  if (isUnlocked) return "Unlocked";
  return "Locked";
}

function getGuideStatusClassName(
  report: ProgressReport | null,
  isUnlocked: boolean
) {
  if (report?.status === "completed") {
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
  }

  if (report?.status === "needs_changes") {
    return "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300";
  }

  if (report?.status === "pending") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
  }

  if (isUnlocked) {
    return "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300";
  }

  return "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
}
