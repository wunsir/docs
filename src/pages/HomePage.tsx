import { Link, useNavigate } from "react-router-dom";
import { useMatching } from "../features/matching/matchingContext";
import { sortModeLabels } from "../features/matching/explainers";
import { usePageTitle } from "../hooks/usePageTitle";

export function HomePage() {
  usePageTitle("首页");
  const navigate = useNavigate();
  const { bundle } = useMatching();
  const featuredMatches = bundle.topMatches.slice(0, 3);

  return (
    <div className="min-h-screen bg-canvas pb-20">
      <section className="relative overflow-hidden rounded-5xl border border-line/70 bg-surface/90 px-6 pb-16 pt-16 shadow-panel md:px-10 md:pb-20 md:pt-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(15,154,134,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(244,157,55,0.18),_transparent_28%)]" />
        <div className="relative grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-accent">校园社团匹配</p>
            <h1 className="mt-4 text-4xl font-display font-bold leading-tight text-ink md:text-6xl">
              发现更适合你的
              <span className="text-accent">校园社团</span>
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">
              三分钟完成偏好测评，系统会基于兴趣、时间、成长目标和社团氛围给出稳定排序。AI
              只负责把结论讲得更像顾问，不接管最终推荐名单。
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/quiz")}
                className="rounded-full bg-accent px-8 py-4 text-lg font-semibold text-white shadow-float transition-all hover:-translate-y-1 hover:bg-accent/90"
              >
                开始智能测评
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById("matching-flow")?.scrollIntoView({ behavior: "smooth" })
                }
                className="rounded-full border border-line bg-white px-8 py-4 text-lg font-semibold text-ink transition-all hover:border-accent hover:text-accent"
              >
                了解使用流程
              </button>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                "规则排序稳定输出 Top 5",
                "报名后自动沉淀到我的申请",
                "具备权限时可切到社团管理视图",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-[1.6rem] border border-line/70 bg-white/70 px-4 py-4 text-sm leading-7 text-ink"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 rounded-[2rem] border border-line/70 bg-white/75 p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-muted">当前匹配画像</p>
              <h2 className="mt-2 font-display text-2xl text-ink">{bundle.persona.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{bundle.persona.summary}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.4rem] border border-line/70 bg-accent-soft p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">排序模式</p>
                <p className="mt-2 font-display text-2xl text-ink">
                  {sortModeLabels[bundle.sortMode]}
                </p>
              </div>
              <div className="rounded-[1.4rem] border border-line/70 bg-[#fff1db] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">首推社团</p>
                <p className="mt-2 font-display text-2xl text-ink">{featuredMatches[0]?.club.name}</p>
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-line/70 bg-surface-strong p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted">可信度说明</p>
              <p className="mt-3 text-sm leading-7 text-ink">
                分数由固定权重的规则引擎计算，切换排序模式只会改变权重，不会让 AI 直接控制结果。
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="matching-flow" className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel">
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">使用流程</p>
          <h2 className="mt-3 font-display text-3xl text-ink">三步完成社团匹配</h2>
          <div className="mt-5 grid gap-3">
            {[
              "1. 先完成智能测评，系统会收集你的兴趣、时间、成长目标和社团氛围偏好。",
              "2. 进入画像页和推荐页，查看匹配结论、推荐理由与风险提醒。",
              "3. 打开社团详情页完成报名，再到“我的申请”；如具备权限，再切到“社团管理”查看记录同步。",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[1.5rem] border border-line/70 bg-white/75 px-4 py-3 text-sm leading-7 text-ink"
              >
                {item}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel">
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">推荐榜单</p>
          <h2 className="mt-3 font-display text-3xl text-ink">当前画像下的热门推荐</h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {featuredMatches.map((match) => (
              <Link
                to={`/clubs/${match.club.id}`}
                key={match.club.id}
                className="group flex h-full flex-col rounded-[2rem] border border-line/70 bg-white/78 p-5 transition-all hover:-translate-y-1 hover:shadow-float"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex rounded-full bg-surface-strong px-3 py-1 text-xs uppercase tracking-[0.2em] text-muted">
                      {match.club.category}
                    </span>
                    <h3 className="mt-4 text-2xl font-display text-ink group-hover:text-accent">
                      {match.club.name}
                    </h3>
                  </div>
                  <span className="rounded-[1rem] bg-accent-soft px-3 py-2 text-sm font-semibold text-ink">
                    {match.score}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-7 text-muted">{match.reasons[0]}</p>
                <p className="mt-4 text-sm font-semibold text-ink">{match.timeFit.label}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {match.fitDimensions.slice(0, 3).map((dimension) => (
                    <span
                      key={dimension.id}
                      className="rounded-full border border-line/70 bg-canvas px-3 py-2 text-xs text-ink"
                    >
                      {dimension.label} {dimension.score}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        {[
          {
            title: "推荐稳定可解释",
            description: "推荐结果由固定规则计算，切换排序视角时依然能清楚说明每个社团为何靠前。",
          },
          {
            title: "报名记录即时同步",
            description: "完成报名后，匹配分、理由摘要和画像标签会同步出现在申请记录中。",
          },
          {
            title: "学生与社团双向联动",
            description: "同一份报名记录会同时驱动学生端申请列表和有权限的社团管理候选人视图，信息保持一致。",
          },
        ].map((item) => (
          <article
            key={item.title}
            className="rounded-5xl border border-line/70 bg-surface/85 p-6 shadow-panel"
          >
            <p className="font-display text-2xl text-ink">{item.title}</p>
            <p className="mt-4 text-sm leading-7 text-muted">{item.description}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
