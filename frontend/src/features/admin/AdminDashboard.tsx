import { useAdminOverview } from "./hooks/useAdminOverview";
import StatOverviewCard from "../../Components/StatOverviewCard";

export default function AdminDashboard() {
  const { data, isLoading, isError } = useAdminOverview();

  if (isLoading) {
    return <div className="py-16 text-center text-slate-500">Loading admin activity...</div>;
  }

  if (isError || !data) {
    return <div className="py-16 text-center text-red-600">Unable to load admin activity.</div>;
  }

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Admin</p>
     
      
      </div>

      <div className="grid gap-4 md:grid-cols-5">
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
        <StatOverviewCard
          label="Active guides"
          value={data.summary.activeGuides}
          description="guides currently available"
          accent="bg-violet-400"
        />
        <StatOverviewCard
          label="Active students"
          value={data.summary.totalStudentActivities}
          description="students currently tied to projects"
          accent="bg-pink-400"
        />
      </div>

      {data.allocationAlerts.length ? (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 text-amber-950 shadow-sm dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
          <h2 className="text-lg font-semibold">Allocation attention required</h2>
          <p className="mt-2 text-sm leading-6">
            {data.allocationAlerts.length} project
            {data.allocationAlerts.length > 1 ? "s are" : " is"} waiting for manual admin action
            because no guide could be auto-allocated.
          </p>
        </div>
      ) : null}

      {/* <div className="grid gap-4 lg:grid-cols-3">
        <InfoCard
          title="Project Activity"
          text="Open the dedicated project tab to inspect all student project allocations."
        />
        <InfoCard
          title="Guide Activity"
          text="Use the guide activity tab to monitor allocation load and remaining capacity."
        />
        <InfoCard
          title="Student Activity"
          text="Use the student activity tab to review project participation by student."
        />
      </div> */}
    </section>
  );
}
