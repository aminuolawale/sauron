interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
}

export function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="border border-neutral-200 p-5">
      <p className="font-mono text-xs text-neutral-400 uppercase tracking-widest mb-3">
        {label}
      </p>
      <p className="font-mono text-3xl font-semibold text-neutral-900 leading-none">
        {value}
      </p>
      {sub && (
        <p className="font-mono text-xs text-neutral-400 mt-2">{sub}</p>
      )}
    </div>
  );
}
