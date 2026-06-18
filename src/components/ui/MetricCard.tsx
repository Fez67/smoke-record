type MetricCardProps = {
  label: string;
  value: string | number;
  helper: string;
  tone?: "default" | "good" | "warn";
};

export function MetricCard({ label, value, helper, tone = "default" }: MetricCardProps) {
  const toneClass =
    tone === "good"
      ? "bg-teal-50 text-app-teal"
      : tone === "warn"
        ? "bg-amber-50 text-app-amber"
        : "bg-white text-app-ink";
  return (
    <div className={`motion-card rounded-lg border border-app-line p-4 shadow-hairline ${toneClass}`}>
      <p className="text-xs font-semibold text-app-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs leading-5 text-app-muted">{helper}</p>
    </div>
  );
}
