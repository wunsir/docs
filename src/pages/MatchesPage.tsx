import { Link } from "react-router-dom";
import { AiDeepAnalysisPanel } from "../components/ai/AiDeepAnalysisPanel";
import { PanelCard } from "../components/cards/PanelCard";
import { PageScaffold } from "../components/layout/PageScaffold";
import { buildMatchesAnalysisRequest } from "../features/ai/prompts";
import { sortModeLabels } from "../features/matching/explainers";
import { useMatching } from "../features/matching/matchingContext";
import type { SortMode } from "../features/matching/types";
import { usePageTitle } from "../hooks/usePageTitle";

const sortModeDescriptions: Record<SortMode, string> = {
  "best-fit": "优先保留综合适配度最高的社团，适合演示“为什么它就是最适合我”。",
  growth: "适当提高成长和技能维度的权重，更适合想主动冲高回报的人。",
  "time-save": "把时间承载放到更高权重，适合课业较满、希望先稳住节奏的人。",
};

export function MatchesPage() {
  usePageTitle("推荐结果");

  const { bundle, sortMode, setSortMode } = useMatching();
  const { topMatches } = bundle;

  return (
    <PageScaffold
      eyebrow="Top Recommendations"
      title={`基于你的测评结果，当前优先推荐这 ${topMatches.length} 个社团`}
      description="最终名次始终由规则引擎负责。你可以切换不同排序视角，但无论是否开启 AI，社团名单、分数和报名链路都稳定可用。"
      routePath="/matches"
      moduleHints={[
        "先看排名，再看每张卡的推荐理由、时间诊断和风险提醒。",
        "每个维度都会给出分数与解释，评委可以直接理解为什么它排在前面。",
        "从这里进入详情页报名，会把当前匹配快照同步到“我的申请”和社团侧候选池。",
      ]}
      nextSteps={[
        "切换排序视角，感受“最适合 / 最能成长 / 最省时间”之间的差异。",
        "打开任一社团详情页，查看更具体的收益、风险和活动方式。",
        "完成报名后再切到“我的申请”和“社团侧”验证双边闭环。",
      ]}
    >
      <PanelCard title="排序视角" eyebrow="Sort Modes">
        <div className="flex flex-wrap gap-3">
          {Object.entries(sortModeLabels).map(([value, label]) => {
            const active = value === sortMode;

            return (
              <button
                key={value}
                type="button"
                onClick={() => setSortMode(value as SortMode)}
                className={
                  active
                    ? "rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
                    : "rounded-full border border-line/80 bg-white/80 px-5 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
                }
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="mt-5 rounded-[1.6rem] border border-line/75 bg-white/78 p-4 text-sm leading-7 text-muted">
          {sortModeDescriptions[sortMode]}
        </div>
      </PanelCard>

      <AiDeepAnalysisPanel
        eyebrow="AI Match Advisor"
        title="AI 深度推荐解读"
        description="AI 只会对当前 Top 推荐做语言化总结、风险提示和报名建议，不会改变规则引擎已经算出的名次与分数。"
        buildRequest={() => buildMatchesAnalysisRequest(bundle)}
      />

      <PanelCard title="Top 5 推荐" eyebrow="Match Cards">
        <div className="grid gap-4">
          {topMatches.map((match, index) => (
            <article
              key={match.club.id}
              className="rounded-[2rem] border border-line/75 bg-white/82 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-surface px-3 py-2 text-xs uppercase tracking-[0.24em] text-muted">
                      No. {index + 1}
                    </span>
                    <span className="text-xs uppercase tracking-[0.28em] text-muted">
                      {match.club.category}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl">{match.club.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted">{match.club.slogan}</p>
                </div>
                <div className="rounded-[1.4rem] bg-accent-soft px-4 py-3 text-right">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">Match Score</p>
                  <p className="mt-1 font-display text-3xl text-ink">{match.score}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_0.8fr_0.8fr]">
                <div className="rounded-[1.5rem] border border-line/75 bg-surface-strong p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">推荐理由</p>
                  <div className="mt-3 grid gap-3">
                    {match.reasons.map((reason) => (
                      <div
                        key={reason}
                        className="rounded-[1.2rem] border border-line/70 bg-white px-4 py-3 text-sm leading-7 text-ink"
                      >
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[1.5rem] border border-line/75 bg-[#fff6ef] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">风险提醒</p>
                  <div className="mt-3 grid gap-3 text-sm leading-7 text-ink">
                    {match.warnings.length > 0 ? (
                      match.warnings.map((warning) => (
                        <div
                          key={warning}
                          className="rounded-[1.2rem] border border-line/70 bg-white/70 px-4 py-3"
                        >
                          {warning}
                        </div>
                      ))
                    ) : (
                      <div className="rounded-[1.2rem] border border-line/70 bg-white/70 px-4 py-3">
                        当前没有明显硬冲突，可以按正常节奏尝试加入。
                      </div>
                    )}
                  </div>
                </div>
                <div className="rounded-[1.5rem] border border-line/75 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">报名建议</p>
                  <p className="mt-3 text-sm font-semibold text-ink">{match.timeFit.label}</p>
                  <p className="mt-2 text-sm leading-7 text-muted">{match.timeFit.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {match.growthHighlights.map((highlight) => (
                      <span
                        key={highlight}
                        className="rounded-full border border-line/70 bg-surface px-3 py-2 text-xs text-ink"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                  <Link
                    to={`/clubs/${match.club.id}`}
                    className="mt-5 inline-flex rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-ink/90"
                  >
                    查看详情并报名
                  </Link>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3 xl:grid-cols-5">
                {match.fitDimensions.map((dimension) => (
                  <div
                    key={dimension.id}
                    className="rounded-[1.2rem] border border-line/70 bg-surface px-4 py-3"
                  >
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">{dimension.label}</p>
                    <p className="mt-2 font-display text-2xl text-ink">{dimension.score}</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{dimension.summary}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </PanelCard>
    </PageScaffold>
  );
}
