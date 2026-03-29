import type { PropsWithChildren, ReactNode } from "react";

type PanelCardProps = PropsWithChildren<{
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
}>;

export function PanelCard({ title, eyebrow, actions, children }: PanelCardProps) {
  return (
    <section className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="mt-2 font-display text-2xl">{title}</h3>
        </div>
        {actions}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
