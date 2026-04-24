import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useAdminOverview } from "../hooks/useAdminOverview";
import TablePagination from "../../../Components/TablePagination";

const REPORT_META = {
  "guide-allocation": {
    title: "Guide allocation report",
    description: "Which guides currently own the biggest share of project allocation.",
  },
  "guide-workload-capacity": {
    title: "Guide workload and capacity report",
    description: "How heavily each guide is loaded compared with remaining capacity.",
  },
  "project-phase-status": {
    title: "Project phase status report",
    description: "Where projects are currently clustered across their latest submitted phase.",
  },
  "project-completion-status": {
    title: "Project completion status report",
    description: "Overall lifecycle mix of projects from unallocated to fully completed.",
  },
  "students-team-members": {
    title: "Students and team members report",
    description: "How project ownership and team participation are distributed across students.",
  },
  "manual-allocation-by-guide": {
    title: "Manual allocation by guide report",
    description: "Where manual allocation pressure exists and which guides are carrying assignments.",
  },
  "guide-wise-allocation": {
    title: "Guide-wise allocation report",
    description: "A guide-by-guide comparison of allocation concentration and project portfolio spread.",
  },
} as const;

type ReportKey = keyof typeof REPORT_META;
type Datum = { label: string; value: number; tone?: string };
type TableColumn = { key: string; label: string };
type TableRow = Record<string, string | number>;

const COLORS = ["#2563eb", "#0f766e", "#f59e0b", "#db2777", "#7c3aed", "#ef4444", "#0891b2", "#10b981"];

export default function AdminReportsPage() {
  const { reportKey } = useParams<{ reportKey: ReportKey }>();
  const { data, isLoading, isError } = useAdminOverview();
  const selectedKey = (reportKey ?? "guide-allocation") as ReportKey;
  const meta = REPORT_META[selectedKey];

  const [statusFilter, setStatusFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [completionFilter, setCompletionFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [allocationFilter, setAllocationFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const guideBase = useMemo(() => {
    if (!data) return [];
    return data.guideActivity
      .map((guide, index) => ({
        id: guide.id,
        label: guide.fullName,
        value: guide.assignedProjects,
        tone: COLORS[index % COLORS.length],
        remaining: guide.remainingCapacity,
        maxProjects: guide.maxProjects,
        isActive: guide.isActive,
        departmentName: guide.departmentName || "-",
        utilization: guide.maxProjects ? Math.round((guide.assignedProjects / guide.maxProjects) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  }, [data]);

  const projectBase = useMemo(() => {
    return (data?.projects ?? []).map((project) => {
      const progressStatus = (project as any).progressStatus;
      const latestPhase = progressStatus?.latestSubmittedPhase ?? 0;
      let completionStatus = "Unallocated";
      if (progressStatus?.isFullyCompleted) completionStatus = "Completed";
      else if (progressStatus?.hasAnySubmission) completionStatus = "In progress";
      else if (project.assignedGuide?.id || (project as any).guideId) completionStatus = "Allocated";

      const teamSize = 1 + (project.members?.length ?? 0);

      return {
        id: project.id,
        projectCode: project.projectCode || "-",
        title: project.title,
        creator: project.creator?.given_name || project.creator?.username || "-",
        guide: project.assignedGuide?.fullName || project.assignedGuide?.fullname || "Not allocated",
        latestPhase,
        completionStatus,
        teamSize,
        memberCount: project.members?.length ?? 0,
      };
    });
  }, [data?.projects]);

  const studentBase = useMemo(() => {
    return (data?.studentActivity ?? []).map((student, index) => ({
      id: student.id,
      label: student.fullName || student.username,
      value: student.projectCount,
      tone: COLORS[index % COLORS.length],
      username: student.username,
      studentClass: student.class || "-",
      division: student.division || "-",
      status: student.isAssigned ? "In project" : "No project",
    }));
  }, [data?.studentActivity]);

  const alertBase = useMemo(() => {
    return (data?.allocationAlerts ?? []).map((alert, index) => ({
      projectId: alert.projectId,
      projectTitle: alert.projectTitle,
      creatorName: alert.creatorName,
      preferredGuideName: alert.preferredGuideName || "Not selected",
      message: alert.message,
      tone: COLORS[index % COLORS.length],
    }));
  }, [data?.allocationAlerts]);

  const departmentOptions = useMemo(() => {
    return ["all", ...new Set(guideBase.map((guide) => guide.departmentName).filter(Boolean))];
  }, [guideBase]);

  const filteredGuideAllocation = useMemo(() => {
    return guideBase.filter((guide) => {
      if (activityFilter === "active" && !guide.isActive) return false;
      if (activityFilter === "inactive" && guide.isActive) return false;
      return true;
    });
  }, [guideBase, activityFilter]);

  const filteredGuideWorkload = useMemo(() => {
    return guideBase.filter((guide) => {
      if (statusFilter === "overloaded" && guide.utilization < 80) return false;
      if (statusFilter === "balanced" && (guide.utilization < 40 || guide.utilization >= 80)) return false;
      if (statusFilter === "light" && guide.utilization >= 40) return false;
      return true;
    });
  }, [guideBase, statusFilter]);

  const filteredPhaseProjects = useMemo(() => {
    return projectBase.filter((project) => {
      if (phaseFilter === "all") return true;
      return String(project.latestPhase || 0) === phaseFilter;
    });
  }, [projectBase, phaseFilter]);

  const filteredCompletionProjects = useMemo(() => {
    return projectBase.filter((project) => {
      if (completionFilter === "all") return true;
      return project.completionStatus === completionFilter;
    });
  }, [projectBase, completionFilter]);

  const filteredStudents = useMemo(() => {
    return studentBase.filter((student) => {
      if (teamFilter === "assigned" && student.status !== "In project") return false;
      if (teamFilter === "unassigned" && student.status !== "No project") return false;
      return true;
    });
  }, [studentBase, teamFilter]);

  const filteredAlerts = useMemo(() => {
    if (allocationFilter === "with-alerts") return alertBase;
    if (allocationFilter === "no-alerts") return [];
    return alertBase;
  }, [alertBase, allocationFilter]);

  const filteredGuideWise = useMemo(() => {
    return guideBase.filter((guide) => {
      if (departmentFilter !== "all" && guide.departmentName !== departmentFilter) return false;
      return true;
    });
  }, [guideBase, departmentFilter]);

  const projectStatusData = useMemo<Datum[]>(() => {
    let completed = 0;
    let inProgress = 0;
    let allocated = 0;
    let unallocated = 0;

    for (const project of filteredCompletionProjects) {
      if (project.completionStatus === "Completed") completed += 1;
      else if (project.completionStatus === "In progress") inProgress += 1;
      else if (project.completionStatus === "Allocated") allocated += 1;
      else unallocated += 1;
    }

    return [
      { label: "Completed", value: completed, tone: "#10b981" },
      { label: "In progress", value: inProgress, tone: "#f59e0b" },
      { label: "Allocated", value: allocated, tone: "#2563eb" },
      { label: "Unallocated", value: unallocated, tone: "#94a3b8" },
    ];
  }, [filteredCompletionProjects]);

  const phaseChartData = useMemo<Datum[]>(() => {
    const buckets = [0, 0, 0, 0, 0];
    for (const project of filteredPhaseProjects) {
      if (project.latestPhase >= 1 && project.latestPhase <= 5) buckets[project.latestPhase - 1] += 1;
    }
    return buckets.map((value, index) => ({
      label: `Phase ${index + 1}`,
      value,
      tone: COLORS[index % COLORS.length],
    }));
  }, [filteredPhaseProjects]);

  const studentParticipationData = useMemo<Datum[]>(() => {
    const noProject = filteredStudents.filter((student) => student.status === "No project").length;
    const oneProject = filteredStudents.filter((student) => student.value === 1).length;
    const multipleLinks = filteredStudents.filter((student) => student.value > 1).length;
    return [
      { label: "No project", value: noProject, tone: "#94a3b8" },
      { label: "One project", value: oneProject, tone: "#2563eb" },
      { label: "Multiple links", value: multipleLinks, tone: "#f59e0b" },
    ];
  }, [filteredStudents]);

  const teamSizeData = useMemo<Datum[]>(() => {
    const solo = filteredCompletionProjects.filter((project) => project.teamSize === 1).length;
    const pairs = filteredCompletionProjects.filter((project) => project.teamSize === 2).length;
    const large = filteredCompletionProjects.filter((project) => project.teamSize >= 3).length;
    return [
      { label: "Solo", value: solo, tone: "#2563eb" },
      { label: "2 Members", value: pairs, tone: "#10b981" },
      { label: "3+ Members", value: large, tone: "#f59e0b" },
    ];
  }, [filteredCompletionProjects]);

  const manualAllocationData = useMemo<Datum[]>(() => {
    return [
      { label: "Allocation alerts", value: filteredAlerts.length, tone: "#ef4444" },
      { label: "Allocated projects", value: data?.summary.allocatedProjects ?? 0, tone: "#10b981" },
      { label: "Unallocated projects", value: data?.summary.unallocatedProjects ?? 0, tone: "#f59e0b" },
    ];
  }, [data?.summary.allocatedProjects, data?.summary.unallocatedProjects, filteredAlerts.length]);

  if (isLoading) {
    return <div className="py-16 text-center text-slate-500">Loading reports...</div>;
  }

  if (isError || !data || !meta) {
    return <div className="py-16 text-center text-red-600">Unable to load reports.</div>;
  }

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Admin Reports</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{meta.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          {meta.description}
        </p>
      </div>

      {selectedKey === "guide-allocation" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Guide status",
                value: activityFilter,
                onChange: setActivityFilter,
                options: [
                  { label: "All guides", value: "all" },
                  { label: "Active only", value: "active" },
                  { label: "Inactive only", value: "inactive" },
                ],
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "guide-allocation-report",
                [
                  { key: "guide", label: "Guide" },
                  { key: "assigned", label: "Assigned Projects" },
                  { key: "remaining", label: "Remaining Capacity" },
                  { key: "maxProjects", label: "Max Projects" },
                  { key: "status", label: "Status" },
                ],
                filteredGuideAllocation.map((guide) => ({
                  guide: guide.label,
                  assigned: guide.value,
                  remaining: guide.remaining,
                  maxProjects: guide.maxProjects,
                  status: guide.isActive ? "Active" : "Inactive",
                }))
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Panel title="Allocation share by guide" subtitle="Bar chart ranking guides by assigned projects.">
              <AnimatedBarChart data={filteredGuideAllocation} />
            </Panel>
            <Panel title="Allocation composition" subtitle="Donut view of current allocation concentration.">
              <AnimatedDonut data={filteredGuideAllocation.slice(0, 6)} centerLabel={`${filteredGuideAllocation.reduce((sum, item) => sum + item.value, 0)}`} centerSubLabel="Assigned" />
            </Panel>
          </div>
          <TablePanel
            title="Guide allocation table"
            columns={[
              { key: "guide", label: "Guide" },
              { key: "assigned", label: "Assigned Projects" },
              { key: "remaining", label: "Remaining Capacity" },
              { key: "maxProjects", label: "Max Projects" },
              { key: "status", label: "Status" },
            ]}
            rows={filteredGuideAllocation.map((guide) => ({
              guide: guide.label,
              assigned: guide.value,
              remaining: guide.remaining,
              maxProjects: guide.maxProjects,
              status: guide.isActive ? "Active" : "Inactive",
            }))}
          />
        </>
      ) : null}

      {selectedKey === "guide-workload-capacity" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Load band",
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { label: "All workloads", value: "all" },
                  { label: "Overloaded (80%+)", value: "overloaded" },
                  { label: "Balanced (40-79%)", value: "balanced" },
                  { label: "Light (<40%)", value: "light" },
                ],
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "guide-workload-capacity-report",
                [
                  { key: "guide", label: "Guide" },
                  { key: "utilization", label: "Utilization %" },
                  { key: "assigned", label: "Assigned" },
                  { key: "remaining", label: "Remaining" },
                  { key: "maxProjects", label: "Max Projects" },
                ],
                filteredGuideWorkload.map((guide) => ({
                  guide: guide.label,
                  utilization: guide.utilization,
                  assigned: guide.value,
                  remaining: guide.remaining,
                  maxProjects: guide.maxProjects,
                }))
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <Panel title="Assigned vs remaining capacity" subtitle="Stacked bars compare used and free capacity for every guide.">
              <StackedCapacityChart data={filteredGuideWorkload} />
            </Panel>
            <Panel title="Workload insights" subtitle="Most heavily loaded guides at a glance.">
              <div className="grid gap-3">
                {filteredGuideWorkload.slice(0, 6).map((guide) => (
                  <InsightCard
                    key={guide.label}
                    label={guide.label}
                    value={`${guide.utilization}% used`}
                    detail={`${guide.value}/${guide.maxProjects} assigned • ${guide.remaining} capacity left`}
                    tone={guide.tone || COLORS[0]}
                  />
                ))}
              </div>
            </Panel>
          </div>
          <TablePanel
            title="Guide workload table"
            columns={[
              { key: "guide", label: "Guide" },
              { key: "utilization", label: "Utilization %" },
              { key: "assigned", label: "Assigned" },
              { key: "remaining", label: "Remaining" },
              { key: "maxProjects", label: "Max Projects" },
            ]}
            rows={filteredGuideWorkload.map((guide) => ({
              guide: guide.label,
              utilization: guide.utilization,
              assigned: guide.value,
              remaining: guide.remaining,
              maxProjects: guide.maxProjects,
            }))}
          />
        </>
      ) : null}

      {selectedKey === "project-phase-status" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Latest phase",
                value: phaseFilter,
                onChange: setPhaseFilter,
                options: [
                  { label: "All phases", value: "all" },
                  { label: "Phase 0", value: "0" },
                  { label: "Phase 1", value: "1" },
                  { label: "Phase 2", value: "2" },
                  { label: "Phase 3", value: "3" },
                  { label: "Phase 4", value: "4" },
                  { label: "Phase 5", value: "5" },
                ],
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "project-phase-status-report",
                [
                  { key: "projectCode", label: "Project Code" },
                  { key: "title", label: "Project" },
                  { key: "creator", label: "Student" },
                  { key: "guide", label: "Guide" },
                  { key: "latestPhase", label: "Latest Phase" },
                ],
                filteredPhaseProjects
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <Panel title="Latest project phase trend" subtitle="Line chart of the latest submitted phase reached by projects.">
              <AnimatedLineChart data={phaseChartData} />
            </Panel>
            <Panel title="Phase distribution" subtitle="Horizontal bars show where current work is concentrated.">
              <AnimatedBarChart data={phaseChartData} />
            </Panel>
          </div>
          <TablePanel
            title="Project phase table"
            columns={[
              { key: "projectCode", label: "Project Code" },
              { key: "title", label: "Project" },
              { key: "creator", label: "Student" },
              { key: "guide", label: "Guide" },
              { key: "latestPhase", label: "Latest Phase" },
            ]}
            rows={filteredPhaseProjects}
          />
        </>
      ) : null}

      {selectedKey === "project-completion-status" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Completion status",
                value: completionFilter,
                onChange: setCompletionFilter,
                options: [
                  { label: "All statuses", value: "all" },
                  { label: "Completed", value: "Completed" },
                  { label: "In progress", value: "In progress" },
                  { label: "Allocated", value: "Allocated" },
                  { label: "Unallocated", value: "Unallocated" },
                ],
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "project-completion-status-report",
                [
                  { key: "projectCode", label: "Project Code" },
                  { key: "title", label: "Project" },
                  { key: "creator", label: "Student" },
                  { key: "guide", label: "Guide" },
                  { key: "completionStatus", label: "Completion Status" },
                ],
                filteredCompletionProjects
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <Panel title="Project completion mix" subtitle="Donut chart showing the overall lifecycle status of projects.">
              <AnimatedDonut data={projectStatusData} centerLabel={`${filteredCompletionProjects.length}`} centerSubLabel="Projects" />
            </Panel>
            <Panel title="Completion status bars" subtitle="Quick comparison across completed, in-progress, allocated, and unallocated work.">
              <AnimatedBarChart data={projectStatusData} />
            </Panel>
          </div>
          <TablePanel
            title="Project completion table"
            columns={[
              { key: "projectCode", label: "Project Code" },
              { key: "title", label: "Project" },
              { key: "creator", label: "Student" },
              { key: "guide", label: "Guide" },
              { key: "completionStatus", label: "Completion Status" },
            ]}
            rows={filteredCompletionProjects}
          />
        </>
      ) : null}

      {selectedKey === "students-team-members" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Student status",
                value: teamFilter,
                onChange: setTeamFilter,
                options: [
                  { label: "All students", value: "all" },
                  { label: "Assigned only", value: "assigned" },
                  { label: "Unassigned only", value: "unassigned" },
                ],
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "students-team-members-report",
                [
                  { key: "student", label: "Student" },
                  { key: "username", label: "Username" },
                  { key: "class", label: "Class" },
                  { key: "division", label: "Division" },
                  { key: "projectCount", label: "Project Count" },
                  { key: "status", label: "Status" },
                ],
                filteredStudents.map((student) => ({
                  student: student.label,
                  username: student.username,
                  class: student.studentClass,
                  division: student.division,
                  projectCount: student.value,
                  status: student.status,
                }))
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <Panel title="Student participation" subtitle="Pie-style donut showing student involvement in projects.">
              <AnimatedDonut data={studentParticipationData} centerLabel={`${filteredStudents.length}`} centerSubLabel="Students" />
            </Panel>
            <Panel title="Team size distribution" subtitle="How projects are split between solo, pair, and larger teams.">
              <AnimatedBarChart data={teamSizeData} />
            </Panel>
          </div>
          <TablePanel
            title="Students and teams table"
            columns={[
              { key: "student", label: "Student" },
              { key: "username", label: "Username" },
              { key: "class", label: "Class" },
              { key: "division", label: "Division" },
              { key: "projectCount", label: "Project Count" },
              { key: "status", label: "Status" },
            ]}
            rows={filteredStudents.map((student) => ({
              student: student.label,
              username: student.username,
              class: student.studentClass,
              division: student.division,
              projectCount: student.value,
              status: student.status,
            }))}
          />
        </>
      ) : null}

      {selectedKey === "manual-allocation-by-guide" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Alert mode",
                value: allocationFilter,
                onChange: setAllocationFilter,
                options: [
                  { label: "All results", value: "all" },
                  { label: "With alerts", value: "with-alerts" },
                  { label: "No alerts", value: "no-alerts" },
                ],
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "manual-allocation-by-guide-report",
                [
                  { key: "projectTitle", label: "Project" },
                  { key: "creatorName", label: "Student" },
                  { key: "preferredGuideName", label: "Preferred Guide" },
                  { key: "message", label: "Alert Message" },
                ],
                filteredAlerts
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Panel title="Manual allocation pressure" subtitle="Donut chart of allocation alerts versus total allocation state.">
              <AnimatedDonut data={manualAllocationData} centerLabel={`${filteredAlerts.length}`} centerSubLabel="Alerts" />
            </Panel>
            <Panel title="Manual allocation insights" subtitle="Projects needing manual attention from admin.">
              {filteredAlerts.length ? (
                <div className="grid gap-3">
                  {filteredAlerts.map((alert) => (
                    <InsightCard
                      key={alert.projectId}
                      label={alert.projectTitle}
                      value={alert.creatorName}
                      detail={alert.message}
                      tone={alert.tone}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState text="No manual allocation alerts right now." />
              )}
            </Panel>
          </div>
          <TablePanel
            title="Manual allocation table"
            columns={[
              { key: "projectTitle", label: "Project" },
              { key: "creatorName", label: "Student" },
              { key: "preferredGuideName", label: "Preferred Guide" },
              { key: "message", label: "Alert Message" },
            ]}
            rows={filteredAlerts}
          />
        </>
      ) : null}

      {selectedKey === "guide-wise-allocation" ? (
        <>
          <Toolbar
            filters={[
              {
                label: "Department",
                value: departmentFilter,
                onChange: setDepartmentFilter,
                options: departmentOptions.map((option) => ({
                  label: option === "all" ? "All departments" : option,
                  value: option,
                })),
              },
            ]}
            onExport={() =>
              exportTableAsExcel(
                "guide-wise-allocation-report",
                [
                  { key: "guide", label: "Guide" },
                  { key: "department", label: "Department" },
                  { key: "assigned", label: "Assigned Projects" },
                  { key: "remaining", label: "Remaining Capacity" },
                  { key: "status", label: "Status" },
                ],
                filteredGuideWise.map((guide) => ({
                  guide: guide.label,
                  department: guide.departmentName,
                  assigned: guide.value,
                  remaining: guide.remaining,
                  status: guide.isActive ? "Active" : "Inactive",
                }))
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <Panel title="Guide-wise allocation comparison" subtitle="Bars showing how projects are split guide by guide.">
              <AnimatedBarChart data={filteredGuideWise} />
            </Panel>
            <Panel title="Guide activity status" subtitle="Pie-style view of active versus inactive guide pool.">
              <AnimatedDonut
                data={[
                  { label: "Active guides", value: filteredGuideWise.filter((guide) => guide.isActive).length, tone: "#10b981" },
                  { label: "Inactive guides", value: filteredGuideWise.filter((guide) => !guide.isActive).length, tone: "#f43f5e" },
                ]}
                centerLabel={`${filteredGuideWise.filter((guide) => guide.isActive).length}`}
                centerSubLabel="Active"
              />
            </Panel>
          </div>
          <TablePanel
            title="Guide-wise allocation table"
            columns={[
              { key: "guide", label: "Guide" },
              { key: "department", label: "Department" },
              { key: "assigned", label: "Assigned Projects" },
              { key: "remaining", label: "Remaining Capacity" },
              { key: "status", label: "Status" },
            ]}
            rows={filteredGuideWise.map((guide) => ({
              guide: guide.label,
              department: guide.departmentName,
              assigned: guide.value,
              remaining: guide.remaining,
              status: guide.isActive ? "Active" : "Inactive",
            }))}
          />
        </>
      ) : null}
    </section>
  );
}

function Toolbar({
  filters,
  onExport,
}: {
  filters: Array<{
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Array<{ label: string; value: string }>;
  }>;
  onExport: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-end lg:justify-between">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filters.map((filter) => (
          <label key={filter.label} className="space-y-2">
            <span className="text-xs uppercase tracking-[0.22em] text-slate-400">{filter.label}</span>
            <select
              value={filter.value}
              onChange={(event) => filter.onChange(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={onExport}
        className="rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-400"
      >
        Export To Excel
      </button>
    </div>
  );
}

function TablePanel({
  title,
  columns,
  rows,
}: {
  title: string;
  columns: TableColumn[];
  rows: TableRow[];
}) {
  const pageSize = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const rowSignature = useMemo(
    () =>
      rows
        .map((row) => columns.map((column) => String(row[column.key] ?? "")).join("|"))
        .join("||"),
    [columns, rows]
  );

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [currentPage, rows]);

  useEffect(() => {
    setCurrentPage(1);
  }, [rowSignature]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-950">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 text-left font-medium text-slate-500">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {paginatedRows.length ? (
              paginatedRows.map((row, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <td key={column.key} className="px-5 py-4 text-slate-700 dark:text-slate-300">
                      {String(row[column.key] ?? "-")}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">
                  No rows match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <TablePagination
        currentPage={currentPage}
        totalItems={rows.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </section>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 px-5 py-8 text-sm text-slate-500 dark:border-slate-700">
      {text}
    </div>
  );
}

function InsightCard({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  tone: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 transition-transform duration-300 hover:-translate-y-1 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start gap-3">
        <span className="mt-1 h-3 w-3 rounded-full" style={{ backgroundColor: tone }} />
        <div className="min-w-0">
          <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <p className="font-medium text-slate-900 dark:text-white">{label}</p>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{value}</p>
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function AnimatedBarChart({ data }: { data: Datum[] }) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="grid gap-4">
      {data.map((item, index) => (
        <div key={`${item.label}-${index}`} className="grid gap-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="truncate font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
            <span className="shrink-0 text-slate-500 dark:text-slate-400">{item.value}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${(item.value / maxValue) * 100}%`,
                backgroundColor: item.tone || COLORS[index % COLORS.length],
                transitionDelay: `${index * 80}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function StackedCapacityChart({
  data,
}: {
  data: Array<{ label: string; value: number; remaining: number; maxProjects: number; tone?: string }>;
}) {
  const maxTotal = Math.max(...data.map((item) => item.maxProjects), 1);

  return (
    <div className="grid gap-4">
      {data.map((item, index) => (
        <div key={item.label} className="grid gap-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="truncate font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
            <span className="shrink-0 text-slate-500 dark:text-slate-400">
              {item.value}/{item.maxProjects}
            </span>
          </div>
          <div className="flex h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="transition-all duration-700 ease-out"
              style={{
                width: `${(item.value / maxTotal) * 100}%`,
                backgroundColor: item.tone || COLORS[index % COLORS.length],
                transitionDelay: `${index * 70}ms`,
              }}
            />
            <div
              className="transition-all duration-700 ease-out"
              style={{
                width: `${(item.remaining / maxTotal) * 100}%`,
                backgroundColor: "#cbd5e1",
                transitionDelay: `${index * 70 + 50}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function AnimatedDonut({
  data,
  centerLabel,
  centerSubLabel,
}: {
  data: Datum[];
  centerLabel: string;
  centerSubLabel: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-center">
      <div className="relative mx-auto h-[220px] w-[220px]">
        <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
          <circle cx="110" cy="110" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="24" />
          {data.map((item, index) => {
            const ratio = total ? item.value / total : 0;
            const dash = ratio * circumference;
            const segment = (
              <circle
                key={`${item.label}-${index}`}
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={item.tone || COLORS[index % COLORS.length]}
                strokeWidth="24"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                style={{
                  transition: "stroke-dasharray 800ms ease, stroke-dashoffset 800ms ease",
                  transitionDelay: `${index * 100}ms`,
                }}
              />
            );
            offset += dash;
            return segment;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{centerLabel}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-400">{centerSubLabel}</p>
        </div>
      </div>

      <div className="grid gap-3">
        {data.map((item, index) => {
          const share = total ? Math.round((item.value / total) * 100) : 0;
          return (
            <div
              key={`${item.label}-${index}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition-transform duration-300 hover:translate-x-1 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.tone || COLORS[index % COLORS.length] }} />
                <span className="font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
              </div>
              <div className="text-right">
                <p className="font-medium text-slate-900 dark:text-white">{item.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{share}% share</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AnimatedLineChart({ data }: { data: Datum[] }) {
  const width = 640;
  const height = 260;
  const padding = 28;
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const stepX = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;
  const points = data.map((item, index) => {
    const x = padding + index * stepX;
    const y = height - padding - (item.value / maxValue) * (height - padding * 2);
    return { ...item, x, y };
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

  return (
    <div className="space-y-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[260px] w-full">
        {[0, 1, 2, 3].map((tick) => {
          const y = padding + ((height - padding * 2) / 3) * tick;
          return <line key={tick} x1={padding} y1={y} x2={width - padding} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />;
        })}
        <path d={path} fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <animate attributeName="stroke-dasharray" from={`0,1000`} to={`1000,0`} dur="1.1s" fill="freeze" />
        </path>
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle cx={point.x} cy={point.y} r="5" fill={point.tone || COLORS[index % COLORS.length]}>
              <animate attributeName="r" from="0" to="5" dur="0.4s" begin={`${0.2 + index * 0.08}s`} fill="freeze" />
            </circle>
            <text x={point.x} y={point.y - 12} textAnchor="middle" fontSize="12" fill="#64748b">
              {point.value}
            </text>
          </g>
        ))}
      </svg>
      <div className={`grid gap-2 text-center text-xs text-slate-500 dark:text-slate-400 ${data.length <= 5 ? "grid-cols-5" : "grid-cols-3 md:grid-cols-6"}`}>
        {data.map((item) => (
          <div key={item.label}>{item.label}</div>
        ))}
      </div>
    </div>
  );
}

function exportTableAsExcel(filename: string, columns: TableColumn[], rows: TableRow[]) {
  const headerRow = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join("");
  const bodyRows = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((column) => `<td>${escapeHtml(String(row[column.key] ?? ""))}</td>`)
          .join("")}</tr>`
    )
    .join("");

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
      </head>
      <body>
        <table border="1">
          <thead><tr>${headerRow}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
