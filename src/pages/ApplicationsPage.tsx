import { Link } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { PageScaffold } from "../components/layout/PageScaffold";
import { useApplications } from "../features/applications/applicationsContext";
import { formatApplicationTimestamp } from "../features/applications/storage";
import { useDemoSession } from "../features/session/demoSessionContext";
import { usePageTitle } from "../hooks/usePageTitle";

const statusLabels = {
  submitted: "已提交",
};

export function ApplicationsPage() {
  const { applications } = useApplications();
  const { hasClubAdminAccess, canManageClub } = useDemoSession();

  usePageTitle("我的申请");

  return (
    <PageScaffold
      eyebrow="申请记录"
      title="我的申请"
      description={
        hasClubAdminAccess
          ? "这里集中展示你已经提交的报名记录，包括社团信息、匹配分、理由摘要和画像标签。页面刷新后依然会从本地恢复同一份快照。"
          : "这里集中展示你已经提交的报名记录，包括社团信息、匹配分、理由摘要和画像标签。当前默认仍是学生视角，刷新后也会从本地恢复同一份快照。"
      }
      moduleHints={[
        "这一页展示的是你真正提交过的报名记录，不会混入额外示例数据。",
        "每条记录都会保留报名时间、匹配分、理由摘要和画像标签快照。",
        "这些记录和社团管理候选池共用同一份保存结果，方便前后视图保持一致。",
      ]}
      nextSteps={
        hasClubAdminAccess
          ? [
              "点进任一社团详情，回看当时的匹配理由和风险提醒。",
              "切到你有权限的社团管理视图，验证同一条记录如何变成候选人卡片。",
              "如需继续报名，可直接从推荐页或详情页补充新的申请记录。",
            ]
          : [
              "点进任一社团详情，回看当时的匹配理由和风险提醒。",
              "如需演示社团管理，请先在侧栏切换到具备权限的负责人身份。",
              "如需继续报名，可直接从推荐页或详情页补充新的申请记录。",
            ]
      }
    >
      {applications.length > 0 ? (
        <>
          <PanelCard title={`已提交 ${applications.length} 份报名`} eyebrow="报名清单">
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
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">报名快照</p>
                      <p className="mt-3 text-sm font-semibold text-ink">
                        {application.timeFitLabel}
                      </p>
                      <p className="mt-2 text-sm leading-7 text-muted">
                        {application.reasonHighlights[0] ?? "报名时未生成额外摘要。"}
                      </p>
                    </div>
                    <div className="rounded-[1.5rem] border border-line/70 bg-white/80 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">继续查看</p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <Link
                          to={`/clubs/${application.clubId}`}
                          className="rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
                        >
                          查看社团详情
                        </Link>
                        {canManageClub(application.clubId) ? (
                          <Link
                            to={`/recruiter?clubId=${application.clubId}`}
                            className="rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
                          >
                            切到社团管理
                          </Link>
                        ) : (
                          <span className="rounded-full border border-line/80 bg-surface px-4 py-2 text-sm text-muted">
                            {hasClubAdminAccess
                              ? "当前身份不能管理这个社团"
                              : "切换到负责人身份后可演示社团管理"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </PanelCard>

          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <PanelCard title="报名状态流转" eyebrow="申请流转">
              <div className="grid gap-3">
                {[
                  "1. 在社团详情页点击“一键报名”，写入当前社团的匹配快照。",
                  "2. 申请页展示报名时间、匹配分、理由摘要和标签，不依赖后端返回。",
                  "3. 社团管理会按 clubId 复用同一条记录，生成候选人视图和联系优先级。",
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

            <PanelCard title="本地保存说明" eyebrow="保存方式">
              <div className="grid gap-3 text-sm leading-7 text-muted">
                <div className="rounded-[1.4rem] border border-line/70 bg-surface px-4 py-3">
                  当前设备浏览器是申请记录的唯一保存位置，刷新页面后仍会自动恢复。
                </div>
                <div className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3">
                  每次报名会保存社团 ID、报名时间、匹配分、理由摘要、时间诊断和画像标签快照。
                </div>
                <div className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3">
                  页面刷新或切换到社团管理时，都会直接读取同一份本地记录恢复展示。
                </div>
              </div>
            </PanelCard>
          </section>
        </>
      ) : (
        <PanelCard title="还没有报名记录" eyebrow="暂无记录">
          <div className="rounded-[1.8rem] border border-dashed border-line/80 bg-white/80 p-6 text-sm leading-7 text-muted">
            <p>
              先从推荐结果或社团详情页完成一次报名，这里就会出现你的申请记录，并同步到社团管理候选人页。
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
