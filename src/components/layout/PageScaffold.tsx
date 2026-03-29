import type { PropsWithChildren } from "react";

type PageScaffoldProps = PropsWithChildren<{
  eyebrow: string;
  title: string;
  description: string;
  moduleHints: string[];
  nextSteps: string[];
}>;

export function PageScaffold({
  eyebrow,
  title,
  description,
  moduleHints,
  nextSteps,
  children,
}: PageScaffoldProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-5xl border border-line/70 bg-surface/85 shadow-panel backdrop-blur">
        <div className="px-6 py-7 xl:px-8 xl:py-8">
          <p className="font-display text-xs uppercase tracking-[0.36em] text-accent">{eyebrow}</p>
          <h2 className="mt-3 font-display text-4xl leading-tight lg:text-5xl">{title}</h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted">{description}</p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel">
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">本页亮点</p>
          <div className="mt-4 grid gap-3">
            {moduleHints.map((item, index) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-[1.4rem] border border-line/75 bg-white/70 px-4 py-3"
              >
                <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <p className="text-sm leading-7 text-ink">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel">
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">继续操作</p>
          <div className="mt-4 grid gap-3">
            {nextSteps.map((item, index) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-[1.4rem] border border-line/75 bg-white/70 px-4 py-3"
              >
                <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <p className="text-sm leading-7 text-ink">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {children}
    </div>
  );
}
