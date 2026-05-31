

interface StatPillProps {
  label: string;
  value: string | number;
}

export function StatPill({ label, value }: StatPillProps) {
  return (
    <div className="bg-canvas text-ink px-6 py-4 rounded-[24px]">
      <div className="text-body-sm text-mute">{label}</div>
      <div className="text-display-sm font-semibold">{value}</div>
    </div>
  );
}
