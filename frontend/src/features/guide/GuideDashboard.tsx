import { useGuideProjects } from "../projects/hooks/useProjects";
import StatOverviewCard from "../../Components/StatOverviewCard";

export default function GuideDashboard() {
  const { data: projects = [] } = useGuideProjects();

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Guide</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
          Guide dashboard
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* <Card label="Profile status" value={profile ? "Created" : "Pending"} /> */}
        <StatOverviewCard
          label="Allocated projects"
          value={projects.length}
          description="projects currently assigned to you"
          accent="bg-sky-400"
          valueClassName="text-3xl"
        />
        {/* <Card label="Department" value={profile?.departmentName || "-"} /> */}
      </div>
    </section>
  );
}
