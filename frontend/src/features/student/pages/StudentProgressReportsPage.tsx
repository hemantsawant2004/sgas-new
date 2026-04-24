import { useState } from "react";
import {
  fileToPdfDataUrl,
  getAbsoluteUploadUrl,
  type ProgressReport,
} from "../../progressReports/services/progressReports.service";
import {
  useCreateProgressReport,
  useStudentProgressReports,
} from "../../progressReports/hooks/useProgressReports";
import { BackButton } from "../../../Components/formcomponents/BackButtonComponent";

export default function StudentProgressReportsPage() {
  const { data, isLoading, isError } = useStudentProgressReports();
  const { mutateAsync: submitReport, isPending, error } = useCreateProgressReport();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState("");

  if (isLoading) {
    return <div className="py-16 text-center text-slate-500">Loading progress reports...</div>;
  }

  if (isError || !data) {
    return <div className="py-16 text-center text-red-600">Unable to load progress reports.</div>;
  }

  const activePhaseState = data.phases.find((phase) => phase.phase === data.nextPhase) ?? null;
  const phaseReportForAction = activePhaseState?.report ?? null;
  const nextPhase = activePhaseState?.phase ?? null;
  const project = data.project;
  const submitDisabled = !project || !project.assignedGuide || !nextPhase || isPending;
  const completedPhases = data.phases.filter(
    (phase) => phase.report?.status === "completed"
  );
  const isProjectCompleted = data.isCompleted;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError("");

    if (!project || !nextPhase) {
      setLocalError("No eligible phase is available for submission.");
      return;
    }

    if (!selectedFile) {
      setLocalError("Please choose a PDF document.");
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setLocalError("Only PDF documents are allowed.");
      return;
    }

    try {
      const documentData = await fileToPdfDataUrl(selectedFile);
      await submitReport({
        projectId: project.id,
        phase: nextPhase,
        title,
        summary,
        documentName: selectedFile.name,
        documentData,
      });

      setTitle("");
      setSummary("");
      setSelectedFile(null);
      const fileInput = document.getElementById("progress-report-file") as HTMLInputElement | null;
      if (fileInput) {
        fileInput.value = "";
      }
    } catch (submissionError: any) {
      setLocalError(
        submissionError?.response?.data?.message ??
          submissionError?.message ??
          "Unable to submit progress report."
      );
    }
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex gap-6">
           <BackButton/>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Progress Report</p>
       </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 ml-12 mt-0">
            Submit each project phase to your assigned guide and wait for completion before unlocking the next phase.
          </p>
        </div>
      </div>

      {!project ? (
        <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          Submit your project first to start progress reporting.
        </div>
      ) : null}

      {project && !project.assignedGuide ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          Progress reporting will open after a guide is assigned to your project.
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-400 p-6 shadow-sm dark:border-slate-800">
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-[720px] items-start px-2 pt-2">
            {data.phases.map((phaseState, index) => {
              const report = phaseState.report;
              const statusLabel = getStudentStatusLabel(report, phaseState.isUnlocked);
              const stepTone = getStepTone(report, phaseState.isUnlocked);

              return (
                <div key={phaseState.phase} className="flex flex-1 items-start">
                  <div className="flex w-full flex-col items-center text-center">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-full border-4 text-lg font-bold shadow-lg ${stepTone.circle}`}
                    >
                      {report?.status === "completed" ? "✓" : phaseState.phase}
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">Phase {phaseState.phase}</p>
                    <p className="mt-1 max-w-[120px] text-xs leading-5 text-white/75">
                      {statusLabel}
                    </p>
                  </div>

                  {index < data.phases.length - 1 ? (
                    <div className="mt-6 h-1 flex-1 rounded-full bg-white/25">
                      <div
                        className={`h-full rounded-full ${
                          report?.status === "completed" ? "bg-pink-400" : "bg-transparent"
                        }`}
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {project && project.assignedGuide && nextPhase && !isProjectCompleted ? (
        <form
          onSubmit={handleSubmit}
          className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
              {phaseReportForAction?.status === "needs_changes"
                ? "Guide requested changes"
                : "Current phase"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              Phase {nextPhase}
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {phaseReportForAction?.status === "needs_changes"
                ? "Update this same phase and resubmit it. The next phase stays locked until this one is completed."
                : "Submit this phase for guide review."}
            </p>
          </div>

          {phaseReportForAction?.status === "needs_changes" && phaseReportForAction.guideRemark ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-100">
              <span className="font-semibold">Guide remark:</span> {phaseReportForAction.guideRemark}
            </div>
          ) : null}

          {phaseReportForAction ? (
            <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/40 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Latest title</p>
                <p className="mt-2 font-medium text-slate-900 dark:text-white">
                  {phaseReportForAction.title}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Current status</p>
                <p className="mt-2 font-medium text-slate-900 dark:text-white">
                  {getStudentStatusLabel(phaseReportForAction, true)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Current PDF</p>
                <a
                  href={getAbsoluteUploadUrl(phaseReportForAction.documentUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex font-medium text-blue-600 hover:text-blue-500"
                >
                  {phaseReportForAction.documentName}
                </a>
              </div>
            </div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Report title</span>
              <input
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950"
                placeholder={
                  phaseReportForAction?.title || `Phase ${nextPhase} report`
                }
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Progress PDF</span>
              <input
                id="progress-report-file"
                required
                type="file"
                accept="application/pdf"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Summary</span>
            <textarea
              required
              minLength={10}
              rows={4}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950"
              placeholder={phaseReportForAction?.summary || "Describe the work completed in this phase."}
            />
          </label>

          {localError ? (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200">
              {localError}
            </p>
          ) : null}

          {!localError && error ? (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200">
              {(error as any)?.response?.data?.message || "Unable to submit progress report."}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitDisabled}
            className="w-full rounded-2xl bg-amber-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending
              ? "Submitting..."
              : phaseReportForAction?.status === "needs_changes"
              ? `Resubmit phase ${nextPhase}`
              : `Submit phase ${nextPhase}`}
          </button>
        </form>
      ) : null}

      {project && isProjectCompleted ? (
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-5 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
          <p className="text-xs uppercase tracking-[0.25em] text-emerald-600 dark:text-emerald-300">
            Project Completed
          </p>
          <h2 className="mt-2 text-2xl font-semibold">Congrats! This project is completed.</h2>
          <p className="mt-2 text-sm">
            All 5 phases have been approved by your guide, so no further progress reports can be submitted.
          </p>
        </div>
      ) : null}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
              Completed phases
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">
              Short progress log
            </h2>
          </div>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {completedPhases.length} of 5 completed
          </span>
        </div>

        {completedPhases.length ? (
          <div className="mt-6 grid gap-3">
            {completedPhases.map((phaseState) => {
              const report = phaseState.report!;

              return (
                <div
                  key={phaseState.phase}
                  className="grid gap-3 rounded-2xl border border-slate-200 px-4 py-4 text-sm dark:border-slate-800 md:grid-cols-[110px_1fr_220px]"
                >
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Phase {phaseState.phase}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900 dark:text-white">
                      {report.title}
                    </p>
                    <p className="mt-1 truncate text-slate-500 dark:text-slate-400">
                      {report.guideRemark || "Completed by guide"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
                    <a
                      href={getAbsoluteUploadUrl(report.documentUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-600 hover:text-blue-500"
                    >
                      PDF
                    </a>
                    <span>
                      {report.reviewedAt
                        ? new Date(report.reviewedAt).toLocaleDateString()
                        : "Completed"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 dark:border-slate-700">
            No completed phases yet.
          </div>
        )}
      </section>
    </section>
  );
}

function getStudentStatusLabel(
  report: ProgressReport | null,
  isUnlocked: boolean
) {
  if (report?.status === "completed") return "Completed";
  if (report?.status === "needs_changes") return "Need changes";
  if (report?.status === "pending") return "Waiting for review";
  if (isUnlocked) return "Ready to submit";
  return "Locked";
}

function getStepTone(report: ProgressReport | null, isUnlocked: boolean) {
  if (report?.status === "completed") {
    return {
      circle:
        "border-pink-200 bg-gradient-to-br from-pink-500 to-rose-500 text-white",
    };
  }

  if (report?.status === "needs_changes") {
    return {
      circle:
        "border-rose-200 bg-gradient-to-br from-rose-500 to-orange-500 text-white",
    };
  }

  if (report?.status === "pending") {
    return {
      circle:
        "border-amber-200 bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950",
    };
  }

  if (isUnlocked) {
    return {
      circle: "border-sky-200 bg-gradient-to-br from-sky-400 to-cyan-500 text-white",
    };
  }

  return {
    circle: "border-white/40 bg-white/20 text-white",
  };
}
