import { Link } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { PageScaffold } from "../components/layout/PageScaffold";
import { useApplications } from "../features/applications/applicationsContext";
import { formatApplicationTimestamp } from "../features/applications/storage";
import { usePageTitle } from "../hooks/usePageTitle";

const statusLabels = {
  submitted: "已提交",
};

export function ApplicationsPage() {
  const { applications } = useApplications();

  usePageTitle("我的申请");

  return (
    <PageScaffold
      eyebrow="Applications Route"
      title="我的申请"
      description="这里集中展示你已经提交的报名记录，包括社团信息、匹配分、理由摘要和画像标签。页面刷新后依然会从本地恢复同一份快照。"
      routePath="/applications"
      moduleHints={[
        "这一页展示的是你真正提交过的报名记录，不是手写假列表。",
        "每条记录都会保留报名时间、匹配分、理由摘要和画像标签快照。",
        "这些记录和社团侧候选池共用同一份本地存储，方便演示闭环。",
      ]}
      nextSteps={[
        "点进任一社团详情，回看当时的匹配理由和风险提醒。",
        "切到社团侧，验证同一条记录如何变成候选人视图。",
        "如需再次演示，可直接从推荐页或详情页继续报名其他社团。",
      ]}
    >
      {applications.length > 0 ? (
        <>
          <PanelCard title={`已提交 ${applications.length} 份报名`} eyebrow="Application List">
            <div className="grid gap-4">
              {applications.map((application) => (
                <article
                  key={application.id}
                  className="rounded-[2rem] border border-line/75 bg-white/78 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-muted">
                        {statusLabels[application.status]}
                      </p>
                      <h3 className="mt-2 font-display text-2xl">{application.clubName}</h3>
                      <p className="mt-2 text-sm leading-7 text-muted">
                        {application.summary}
                      </p>
                    </div>
                    <div className="grid gap-2 md:text-right">
                      <span className="rounded-full bg-accent-soft px-4 py-2 text-sm text-ink">
                        匹配分 {application.matchScore}
                      </span>
                      <span className="text-sm text-muted">
                        {formatApplicationTimestamp(application.submittedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {application.fitTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line/80 bg-surface-strong px-3 py-2 text-sm text-ink"
                      >
                        {tag}
                      </span>
                    ))}
                    {application.applicantTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line/80 bg-white px-3 py-2 text-sm text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
                    <div className="rounded-[1.5rem] border border-line/70 bg-surface p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">
                        Match Snapshot
                      </p>
                      <p className="mt-3 text-sm font-semibold text-ink">
                        {application.timeFitLabel}
                      </p>
                      <p className="mt-2 text-sm leading-7 text-muted">
                        {application.reasonHighlights[0] ?? "报名时未生成额外摘要。"}
                      </p>
                    </div>
                    <div className="rounded-[1.5rem] border border-line/70 bg-white/80 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">Link View</p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <Link
                          to={`/clubs/${application.clubId}`}
                          className="rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
                        >
                          查看社团详情
                        </Link>
                        <Link
                          to={`/recruiter?clubId=${application.clubId}`}
                          className="rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
                        >
                          切到社团侧
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </PanelCard>

          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <PanelCard title="报名状态流转" eyebrow="Flow">
              <div className="grid gap-3">
                {[
                  "1. 在社团详情页点击“一键报名”，写入当前社团的匹配快照。",
                  "2. 申请页展示报名时间、匹配分、理由摘要和标签，不依赖后端返回。",
                  "3. 社团侧按 clubId 复用同一条记录，生成候选人视图和联系优先级。",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3 text-sm leading-7 text-ink"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard title="本地保存说明" eyebrow="Persistence">
              <div className="grid gap-3 text-sm leading-7 text-muted">
                <div className="rounded-[1.4rem] border border-line/70 bg-surface px-4 py-3">
                  使用 `localStorage` 的 `club-match-platform.applications` 作为唯一数据源。
                </div>
                <div className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3">
                  每次报名会保存社团 ID、报名时间、匹配分、理由摘要、时间诊断和画像标签快照。
                </div>
                <div className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3">
                  页面刷新或切换到社团侧时，都会直接读取同一份本地记录恢复展示。
                </div>
              </div>
            </PanelCard>
          </section>
        </>
      ) : (
        <PanelCard title="还没有报名记录" eyebrow="Empty State">
          <div className="rounded-[1.8rem] border border-dashed border-line/80 bg-white/80 p-6 text-sm leading-7 text-muted">
            <p>
              先从推荐结果或社团详情页完成一次报名，这里就会出现你的申请记录，并同步到社团侧候选人页。
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/matches"
                className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
              >
                去看推荐结果
              </Link>
              <Link
                to="/clubs/robotics-lab"
                className="rounded-full border border-line/80 px-5 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
              >
                直接查看社团详情
              </Link>
            </div>
          </div>
        </PanelCard>
      )}
    </PageScaffold>
  );
}
