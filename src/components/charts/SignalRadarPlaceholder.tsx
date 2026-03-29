type SignalRadarPlaceholderProps = {
  signals: Array<{ label: string; value: number }>;
};

export function SignalRadarPlaceholder({ signals }: SignalRadarPlaceholderProps) {
  return (
    <div className="grid gap-4 rounded-[2rem] border border-line/75 bg-white/70 p-5 md:grid-cols-[1fr_0.9fr]">
      <div className="relative flex min-h-[240px] items-center justify-center rounded-[1.6rem] border border-dashed border-accent/35 bg-[radial-gradient(circle,_rgba(15,154,134,0.12),_transparent_58%)]">
        <div className="grid h-44 w-44 place-items-center rounded-full border border-accent/30">
          <div className="grid h-32 w-32 place-items-center rounded-full border border-sun/60">
            <div className="h-20 w-20 rounded-full bg-accent/20" />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_49%,rgba(15,154,134,0.14)_50%,transparent_51%),linear-gradient(90deg,transparent_49%,rgba(15,154,134,0.14)_50%,transparent_51%)] bg-[length:100%_33%,33%_100%]" />
      </div>

      <div className="grid gap-3">
        {signals.map((signal) => (
          <div
            key={signal.label}
            className="rounded-[1.4rem] border border-line/75 bg-surface-strong px-4 py-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-ink">{signal.label}</span>
              <span className="text-sm font-semibold text-accent">{signal.value}%</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-accent to-sun"
                style={{ width: `${signal.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
