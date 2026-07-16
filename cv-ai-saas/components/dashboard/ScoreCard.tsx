export default function ScoreCard({ label, value }: { label: string; value: number }) {
  const color = value >= 75 ? "bg-confirm" : value >= 50 ? "bg-signal" : "bg-signal";
  return (
    <div className="bg-surface border border-line rounded-xl p-4">
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-xs uppercase tracking-wide text-muted">{label}</span>
        <span className="font-mono text-sm">{value}/100</span>
      </div>
      <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}
