import type { PropsWithChildren } from "react";

type PageScaffoldProps = PropsWithChildren<{
  eyebrow: string;
  title: string;
  description: string;
  routePath: string;
  moduleHints: string[];
  nextSteps: string[];
}>;

export function PageScaffold({
  eyebrow,
  title,
  description,
  routePath,
  moduleHints,
  nextSteps,
  children,
}: PageScaffoldProps) {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-5xl border border-line/70 bg-surface/85 shadow-panel backdrop-blur">
        <div className="grid gap-6 px-6 py-7 xl:grid-cols-[1.45fr_0.8fr] xl:px-8 xl:py-8">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.36em] text-accent">{eyebrow}</p>
            <h2 className="mt-3 font-display text-4xl leading-tight lg:text-5xl">{title}</h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-muted">{description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {["规则排序稳定", "本地持久化可演示", "AI 失败不拖主流程"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-line/80 bg-white/75 px-4 py-2 text-sm text-ink"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 rounded-[2rem] border border-line/70 bg-white/75 p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-muted">Route Path</p>
              <p className="mt-2 break-all rounded-2xl bg-surface-strong px-3 py-3 font-mono text-sm text-ink">
                {routePath}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line/70 bg-accent-soft p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">Demo Status</p>
                <p className="mt-2 font-display text-xl text-ink">Ready</p>
              </div>
              <div className="rounded-2xl border border-line/70 bg-[#fff1db] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">Delivery</p>
                <p className="mt-2 font-display text-xl text-ink">Pages Safe</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel">
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">页面证明点</p>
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
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">演示可讲点</p>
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
