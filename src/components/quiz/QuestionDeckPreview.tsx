import type { QuestionnaireStep } from "../../features/matching/types";

type QuestionDeckPreviewProps = {
  steps: QuestionnaireStep[];
};

export function QuestionDeckPreview({ steps }: QuestionDeckPreviewProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {steps.map((step, index) => (
        <article
          key={step.id}
          className="rounded-[2rem] border border-line/75 bg-white/75 p-5 transition-transform hover:-translate-y-1"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">
                Step {index + 1}
              </p>
              <h4 className="mt-2 font-display text-xl">{step.title}</h4>
            </div>
            <span className="rounded-full border border-line/80 px-3 py-1 text-xs text-muted">
              Skeleton
            </span>
          </div>
          <p className="mt-3 text-sm leading-7 text-muted">{step.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {step.features.map((choice) => (
              <span
                key={choice}
                className="rounded-full border border-line/80 bg-surface-strong px-3 py-2 text-sm text-ink"
              >
                {choice}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
