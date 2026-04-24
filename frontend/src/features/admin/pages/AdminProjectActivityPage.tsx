import { useEffect, useMemo, useState } from "react";
import {
  useAdminOverview,
  useDeleteProject,
} from "../hooks/useAdminOverview";
import { getAbsoluteUploadUrl } from "../../progressReports/services/progressReports.service";
import { FaTrash } from "react-icons/fa";
import StatOverviewCard from "../../../Components/StatOverviewCard";
import TablePagination from "../../../Components/TablePagination";

const PAGE_SIZE = 5;

export default function AdminProjectActivityPage() {
  const { data, isLoading, isError } = useAdminOverview();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();

  const filteredProjects = useMemo(() => {
    const projects = data?.projects ?? [];
    return projects.filter((project) => {
      const creator = project.creator?.given_name || project.creator?.username || "";
      const guide =
        project.assignedGuide?.fullName ||
        project.assignedGuide?.fullname ||
        project.preferredGuide?.fullName ||
        project.preferredGuide?.fullname ||
        "";

      return `${project.title} ${project.projectCode || ""} ${creator} ${guide} ${project.technology}`
        .toLowerCase()
        .includes(search.toLowerCase());
    });
  }, [data?.projects, search]);

  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredProjects.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, filteredProjects]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    const totalPages = Math.max(Math.ceil(filteredProjects.length / PAGE_SIZE), 1);
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, filteredProjects.length]);

  if (isLoading) {
    return <div className="py-16 text-center text-slate-500">Loading project activity...</div>;
  }

  if (isError || !data) {
    return <div className="py-16 text-center text-red-600">Unable to load project activity.</div>;
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Admin</p>
          
        </div>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search project, student or guide"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 md:max-w-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatOverviewCard
          label="Total projects"
          value={data.summary.totalProjects}
          description="projects in the system"
          accent="bg-sky-400"
        />
        <StatOverviewCard
          label="Allocated"
          value={data.summary.allocatedProjects}
          description="already matched with guides"
          accent="bg-emerald-400"
        />
        <StatOverviewCard
          label="Unallocated"
          value={data.summary.unallocatedProjects}
          description="still waiting on guide assignment"
          accent="bg-amber-400"
        />
      </div>

      {data.allocationAlerts.length ? (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 shadow-sm dark:border-amber-800 dark:bg-amber-950/30">
          <h2 className="text-lg font-semibold text-amber-950 dark:text-amber-100">
            Admin notification
          </h2>
          <p className="mt-2 text-sm text-amber-900 dark:text-amber-200">
            Some projects could not be auto-allocated because guide capacity is exhausted or no
            guide is currently available.
          </p>
          <div className="mt-4 space-y-3">
            {data.allocationAlerts.map((alert) => (
              <div
                key={alert.projectId}
                className="rounded-2xl border border-amber-200 bg-white/70 px-4 py-3 dark:border-amber-900 dark:bg-slate-900/70"
              >
                <p className="font-medium text-slate-900 dark:text-white">
                  {alert.projectTitle} · {alert.creatorName}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Preferred guide: {alert.preferredGuideName || "Not selected"}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-950">
              <tr>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Project</th>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Technology</th>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Student Team</th>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Allocated Guide</th>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Progress Status</th>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Final PDF</th>
                <th className="px-5 py-4 text-left font-medium text-slate-500">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paginatedProjects.map((project) => {
                const progressStatus = (project as any).progressStatus;

                return (
                <tr key={project.id}>
                  <td className="px-5 py-4 align-top">
                   
                    <p className="mt-1 text-xs font-bold text-slate-800 dark:text-white">
                     {project.projectCode || "-"}
                    </p>
                  </td>
                  
                  <td className="px-5 py-4 align-top">
                     <p className="mt-1 text-xs text-slate-900 dark:text-white">{project.technology}</p>
                  </td>

                  <td className="px-5 py-4 align-top">
                    <p className="font-medium text-slate-800 dark:text-white">
                      {project.creator?.given_name || project.creator?.username || "-"}
                    </p>
                    {/* <p className="mt-2 text-xs text-slate-500">
                      Members:{" "}
                      {project.members?.length
                        ? project.members
                            .map((member) => member.given_name || member.username)
                            .join(", ")
                        : "No extra members"}
                    </p> */}
                  </td>
                
                  <td className="px-5 py-4 align-top">
                    <span className="rounded-full px-3 py-1 text-xs font-medium text-black dark:text-white">
                      {project.assignedGuide?.fullName ||
                        project.assignedGuide?.fullname ||
                        "Not allocated"}
                    </span>
                    {(project as any).allocationIssue ? (
                      <p className="mt-2 max-w-xs text-xs text-amber-700 dark:text-amber-300">
                        {(project as any).allocationIssue.message}
                      </p>
                    ) : null}
                  </td>

                  <td className="px-5 py-4 align-top">
                    <div className="min-w-[170px]">
                      {/* <p className="font-medium text-slate-800 dark:text-white">
                        {progressStatus?.completedPhaseCount ?? 0}/{progressStatus?.totalPhases ?? 5} phases completed
                      </p> */}
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {progressStatus?.hasAnySubmission
                          ? `phase: ${progressStatus.latestSubmittedPhase}`
                          : "No progress submitted yet"}
                      </p>
                      <p
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          progressStatus?.isFullyCompleted
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : " text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                        }`}
                      >
                        {progressStatus?.isFullyCompleted ? "Completed" : "In progress"}
                      </p>
                    </div>
                  </td>
                  
                  <td className="px-5 py-4 align-top">
                    {progressStatus?.isFullyCompleted && progressStatus.finalReport?.documentUrl ? (
                      <a
                        href={getAbsoluteUploadUrl(progressStatus.finalReport.documentUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2 text-xs font-medium text-blue-600 transition dark:text-green-500"
                      >
                        {progressStatus.finalReport.documentName}
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        In Progress
                      </span>
                    )}
                  </td>

                  {/* <td className="px-5 py-4 align-top">
                    {isPending ? (
                      <div className="flex min-w-[240px] flex-col gap-2">
                        <select
                          value={selectedGuideId}
                          onChange={(event) =>
                            setSelectedGuides((current) => ({
                              ...current,
                              [project.id]: event.target.value,
                            }))
                          }
                          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                        >
                          <option value="">Select active guide</option>
                          {activeGuides.map((guide) => (
                            <option key={guide.id} value={guide.id}>
                              {guide.fullName} ({guide.assignedProjects}/{guide.maxProjects})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={isAssigning || !selectedGuideId}
                          onClick={() =>
                            assignGuide({
                              projectId: project.id,
                              guideId: Number(selectedGuideId),
                            })
                          }
                          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                        >
                          {isAssigning ? "Assigning..." : "Assign guide"}
                        </button>
                      </div>
                    ) : (
                      <span className="text-sm text-emerald-700 dark:text-emerald-300">
                        Already allocated
                      </span>
                    )}
                  </td> */}

                  <td className="px-5 py-4 align-top">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => deleteProject(project.id)}
                      className="px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/30"
                    ><FaTrash/>
                    
                    </button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={currentPage}
          totalItems={filteredProjects.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>
    </section>
  );
}

