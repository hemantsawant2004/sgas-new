import { useState } from "react";
import { useTrackProjectByCode } from "../hooks/useAdminOverview";

export default function AdminTrackProjectPage() {
  const [projectCode, setProjectCode] = useState("");
  const [project, setProject] = useState<any | null>(null);
  const [localError, setLocalError] = useState("");
  const { mutateAsync: trackProject, isPending } = useTrackProjectByCode();

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError("");

    if (!projectCode.trim()) {
      setLocalError("Enter a project code to track.");
      return;
    }

    try {
      const data = await trackProject(projectCode.trim().toUpperCase());
      setProject(data);
    } catch (error: any) {
      setProject(null);
      setLocalError(error?.response?.data?.message ?? "Unable to track this project.");
    }
  };

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Admin</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
          Track project by code
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Search a project using its generated code to view allocation, team, and phase progress in one place.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-end"
      >
        <label className="flex-1 space-y-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Project code</span>
          <input
            value={projectCode}
            onChange={(event) => setProjectCode(event.target.value.toUpperCase())}
            placeholder="Example: VPIMSR-2026-0001"
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950"
          />
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-2xl bg-slate-900 px-5 py-3 font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
        >
          {isPending ? "Tracking..." : "Track project"}
        </button>
      </form>

      {localError ? (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200">
          {localError}
        </div>
      ) : null}

      {project ? (
        <div className="space-y-6">
          <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Project overview</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {project.title}
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Code: <span className="font-medium text-slate-900 dark:text-white">{project.projectCode}</span>
              </p>
              <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {project.description}
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <MetricCard label="Technology" value={project.technology} />
                <MetricCard
                  label="Creator"
                  value={project.creator?.given_name || project.creator?.username || "-"}
                />
                <MetricCard
                  label="Assigned Guide"
                  value={project.assignedGuide?.fullName || project.assignedGuide?.fullname || "Not allocated"}
                />
              </div>
            </article>

            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Team</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                Members
              </h2>
              <div className="mt-5 grid gap-3">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Leader</p>
                  <p className="mt-2 font-medium text-slate-900 dark:text-white">
                    {project.creator?.given_name || project.creator?.username || "-"}
                  </p>
                </div>
                {project.members?.length ? (
                  project.members.map((member: any) => (
                    <div key={member.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {member.given_name || member.username}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{member.username}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 dark:border-slate-700">
                    No extra team members.
                  </div>
                )}
              </div>
            </article>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Phase tracking</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                  Progress timeline
                </h2>
              </div>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {project.progressReports?.length ?? 0} submitted reports
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {project.phases.map((phase: any) => (
                <div
                  key={phase.phase}
                  className={`rounded-3xl border p-5 ${
                    phase.status === "completed"
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30"
                      : phase.status === "pending"
                        ? "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30"
                        : phase.status === "needs_changes"
                          ? "border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30"
                          : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Phase {phase.phase}</p>
                  <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                    {formatPhaseStatus(phase.status)}
                  </p>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                    {phase.report?.title || "No submission yet"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Submitted reports</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              Report log
            </h2>

            {project.progressReports?.length ? (
              <div className="mt-6 grid gap-4">
                {project.progressReports.map((report: any) => (
                  <article
                    key={report.id}
                    className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Phase {report.phase}</p>
                        <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                          {report.title}
                        </h3>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(report.status)}`}>
                        {formatPhaseStatus(report.status)}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {report.summary}
                    </p>
                    {report.guideRemark ? (
                      <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                        Guide remark: {report.guideRemark}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 dark:border-slate-700">
                No progress reports have been submitted yet.
              </div>
            )}
          </section>
        </div>
      ) : null}
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-2 font-medium text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function formatPhaseStatus(status: string) {
  if (status === "completed") return "Completed";
  if (status === "pending") return "Pending review";
  if (status === "needs_changes") return "Needs changes";
  return "Not started";
}

function getStatusBadge(status: string) {
  if (status === "completed") {
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  if (status === "pending") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
  }
  if (status === "needs_changes") {
    return "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300";
  }
  return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}
