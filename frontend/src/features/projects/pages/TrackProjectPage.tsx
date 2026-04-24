import { useState } from "react";
import { useTrackProject } from "../hooks/useProjects";
import type { Project } from "../services/projects.service";

const guideName = (guide?: { fullName?: string; fullname?: string } | null) =>
  guide?.fullName ?? guide?.fullname ?? "Not assigned";

function ProjectTrackingDetails({ project }: { project: Project }) {
  const currentPhase = project.progressReports?.[project.progressReports.length - 1]?.phase || 0;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="grid gap-6">
        {/* Project Name */}
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Project Name</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
            {project.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {project.description}
          </p>
        </div>

        {/* Project Code */}
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Project Code</p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white">
            {project.projectCode || "-"}
          </p>
        </div>

        {/* Technology */}
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Technology Stack</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.technology?.split(",").map((tech, idx) => (
              <span
                key={idx}
                className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-200"
              >
                {tech.trim()}
              </span>
            ))}
          </div>
        </div>

        {/* Leader & Team Members */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Project Leader</p>
            <div className="mt-2 rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
              <p className="font-medium text-slate-900 dark:text-white">
                {project.creator?.given_name || project.creator?.username || "-"}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Roll No: {project.creator?.rollNumber || "-"}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Team Members</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {project.members?.length ? (
                project.members.map((member) => (
                  <span
                    key={member.id}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    title={`Roll: ${member.rollNumber || "N/A"}`}
                  >
                    {member.given_name || member.username}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">No additional members</span>
              )}
            </div>
          </div>
        </div>

        {/* Allocated Guide */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Assigned Guide</p>
            <div className="mt-2 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-900/20">
              <p className="font-medium text-slate-900 dark:text-white">
                {guideName(project.assignedGuide)}
              </p>
              {project.assignedGuide?.departmentName && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {project.assignedGuide.departmentName}
                </p>
              )}
            </div>
          </div>

          {/* Current Phase */}
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Current Phase</p>
            <div className="mt-2">
              <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 dark:bg-indigo-900/20">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 font-semibold text-white">
                  {currentPhase || "0"}
                </span>
                <span className="font-medium text-indigo-900 dark:text-indigo-100">
                  {currentPhase > 0 ? `Phase ${currentPhase}` : "Not Started"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Reports Timeline */}
        {project.progressReports && project.progressReports.length > 0 && (
          <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Phase History</p>
            <div className="space-y-3">
              {project.progressReports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-slate-300 text-xs font-semibold text-slate-700 dark:bg-slate-600 dark:text-slate-200">
                    {report.phase}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white">{report.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {report.summary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 items-center">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${
                          report.status === "completed"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300"
                            : report.status === "needs_changes"
                              ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300"
                              : "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
                        }`}
                      >
                        {report.status.replace("_", " ").toUpperCase()}
                      </span>
                      {report.reviewedAt && (
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Reviewed: {new Date(report.reviewedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackProjectPage() {
  const [projectCode, setProjectCode] = useState("");
  const [searchCode, setSearchCode] = useState("");
  const { data: project, isLoading, isError, error } = useTrackProject(searchCode);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (projectCode.trim()) {
      setSearchCode(projectCode.trim().toUpperCase());
    }
  };

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Track Projects</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
          Track a project
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Enter a project code to view its details, team, guide, and progress
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          placeholder="Enter project code (e.g., VPIMSR-2026-0001)"
          value={projectCode}
          onChange={(e) => setProjectCode(e.target.value)}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400"
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
        >
          Track
        </button>
      </form>

      {/* Results */}
      {isLoading && (
        <div className="py-16 text-center text-slate-500">
          Searching for project <strong>{searchCode}</strong>...
        </div>
      )}

      {isError && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200">
          <p className="font-medium">Project not found</p>
          <p className="text-sm mt-1">
            {error instanceof Error ? error.message : "Unable to find the project with this code."}
          </p>
        </div>
      )}

      {project && !isLoading && <ProjectTrackingDetails project={project} />}

      {!project && !isLoading && !isError && searchCode && (
        <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700">
          No project found. Please check the code and try again.
        </div>
      )}

      {!searchCode && !isLoading && !isError && (
        <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700">
          Enter a project code to get started.
        </div>
      )}
    </section>
  );
}
