import { Link } from "react-router-dom";
import { AiDeepAnalysisPanel } from "../components/ai/AiDeepAnalysisPanel";
import { SignalRadarPlaceholder } from "../components/charts/SignalRadarPlaceholder";
import { buildPersonaAnalysisRequest } from "../features/ai/prompts";
import { useMatching } from "../features/matching/matchingContext";
import { usePageTitle } from "../hooks/usePageTitle";

export function PersonaPage() {
  usePageTitle("你的画像");
  const { bundle } = useMatching();
  const { persona, questionnaire, topMatches } = bundle;

  return (
    <div className="min-h-screen bg-canvas py-12 text-ink md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="rounded-5xl border border-line/70 bg-surface/90 p-6 shadow-panel md:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.32em] text-accent">Persona Snapshot</p>
          <div className="mt-4 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div>
              <h1 className="text-4xl font-display font-bold leading-tight md:text-5xl">
                {persona.title}
              </h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">{persona.summary}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {persona.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line/70 bg-white px-4 py-2 text-sm font-medium text-ink"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-line/70 bg-white/75 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-muted">推荐依据来自这些输入</p>
              <div className="mt-4 grid gap-3">
                <div className="rounded-[1.4rem] border border-line/70 bg-surface px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">兴趣</p>
                  <p className="mt-2 text-sm leading-7 text-ink">{questionnaire.interests.join(" / ")}</p>
                </div>
                <div className="rounded-[1.4rem] border border-line/70 bg-surface px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">成长目标</p>
                  <p className="mt-2 text-sm leading-7 text-ink">{questionnaire.goals.join(" / ")}</p>
                </div>
                <div className="rounded-[1.4rem] border border-line/70 bg-accent-soft px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">时间与节奏</p>
                  <p className="mt-2 text-sm leading-7 text-ink">
                    每周约 {questionnaire.weeklyHours} 小时，可投入时段为 {questionnaire.timePreference.join(" / ")}
                    。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[2.5rem] border border-line/50 bg-white p-8 shadow-sm">
            <div className="rounded-[1.8rem] border border-line/60 bg-surface-strong p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-muted">Signal Radar</p>
              <div className="mt-4">
                <SignalRadarPlaceholder signals={persona.signals} />
              </div>
            </div>

            <div className="mt-6 rounded-[1.8rem] border border-line/60 bg-surface p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-muted">Ideal Club Traits</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {persona.idealClubTraits.map((trait) => (
                  <span
                    key={trait}
                    className="rounded-full border border-line/50 bg-white px-4 py-2 text-sm text-ink"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-[2.5rem] border border-line/50 bg-white p-8 shadow-sm">
            <div className="rounded-[1.8rem] bg-accent-soft p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-muted">Persona Insight</p>
              <p className="mt-4 text-lg leading-8 text-ink">{persona.caution}</p>
            </div>

            <div className="mt-6 grid gap-4">
              {topMatches.slice(0, 3).map((match, index) => (
                <article
                  key={match.club.id}
                  className="rounded-[1.8rem] border border-line/60 bg-surface p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">
                        推荐第 {index + 1} 位 · {match.club.category}
                      </p>
                      <h2 className="mt-2 font-display text-2xl">{match.club.name}</h2>
                    </div>
                    <div className="rounded-[1.2rem] bg-white px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">Score</p>
                      <p className="mt-1 font-display text-3xl">{match.score}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-muted">{match.reasons[0]}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-8">
          <AiDeepAnalysisPanel
            eyebrow="AI Persona Coach"
            title="AI 深度画像分析"
            description="基于当前真实问卷输入、规则画像和 Top 推荐，再补一层更像顾问的语言化解释。即使 AI 不可用，当前页面的画像、雷达图和推荐预览仍然完整可用。"
            buildRequest={() => buildPersonaAnalysisRequest(bundle)}
          />
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-center">
          <Link
            to="/quiz"
            className="inline-flex rounded-full border border-line/80 bg-white px-6 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
          >
            返回调整测评
          </Link>
          <Link
            to="/matches"
            className="inline-flex rounded-full bg-accent px-10 py-4 text-lg font-semibold text-white shadow-float transition-all hover:-translate-y-1 hover:bg-accent/90"
          >
            查看为你推荐的社团
          </Link>
        </div>
      </div>
    </div>
  );
}
