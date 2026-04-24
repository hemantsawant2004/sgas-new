type StatOverviewCardProps = {
  label: string;
  value: string | number;
  description?: string;
  accent?: string;
  valueClassName?: string;
};

export default function StatOverviewCard({
  label,
  value,
  description,
  accent = "bg-sky-400",
  valueClassName = "text-4xl",
}: StatOverviewCardProps) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-28px_rgba(15,23,42,0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_48px_-28px_rgba(15,23,42,0.35)] dark:border-slate-800 dark:bg-slate-900">
      <div className={`h-1.5 w-16 rounded-full ${accent}`} />
      <p className="mt-5 text-xs uppercase tracking-[0.28em] text-slate-400">{label}</p>
      <p className={`mt-4 font-semibold tracking-tight text-slate-900 dark:text-white ${valueClassName}`}>
        {value}
      </p>
      {description ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      ) : null}
    </div>
  );
}
