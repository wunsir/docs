import { Link, useSearchParams } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { PageScaffold } from "../components/layout/PageScaffold";
import { getClubById } from "../data/clubs";
import { useApplications } from "../features/applications/applicationsContext";
import { buildRecruiterCandidates } from "../features/applications/storage";
import { useDemoSession } from "../features/session/demoSessionContext";
import { usePageTitle } from "../hooks/usePageTitle";

const priorityClassNames = {
  immediate: "bg-accent text-white",
  "follow-up": "bg-[#fff1db] text-ink",
  observe: "bg-surface text-ink",
};

export function RecruiterPage() {
  const [searchParams] = useSearchParams();
  const { applications } = useApplications();
  const { canManageClub, managedClubIds, profile } = useDemoSession();
  const managedApplications = applications.filter((application) => canManageClub(application.clubId));
  const requestedClubId = searchParams.get("clubId");
  const selectedClubId =
    requestedClubId && canManageClub(requestedClubId)
      ? requestedClubId
      : managedClubIds[0] ?? "";
  const selectedClubApplications = applications.filter(
    (application) => application.clubId === selectedClubId && canManageClub(application.clubId),
  );
  const candidateQueue = buildRecruiterCandidates(selectedClubApplications);
  const recruiterOverview = buildRecruiterCandidates(managedApplications);
  const selectedClub = selectedClubId ? getClubById(selectedClubId) : null;
  const requestedOutOfScope = requestedClubId !== null && !canManageClub(requestedClubId);
  const otherClubApplicationsExist = applications.length > 0 && managedApplications.length === 0;

  usePageTitle("社团管理");

  return (
    <PageScaffold
      eyebrow="社团工作台"
      title="社团管理视图"
      description={`当前身份：${profile.label}。这里会按你有权限管理的社团读取同一份报名记录，展示匹配分、标签、联系优先级和风险提示。`}
      moduleHints={[
        "候选人列表只会根据你有权限管理的社团生成，不会裸露其他社团的数据。",
        "联系优先级由匹配分和时间冲突等级共同决定，便于快速判断跟进顺序。",
        "标签、摘要和风险提醒会与学生端申请页复用同一份快照，信息保持一致。",
      ]}
      nextSteps={[
        "先切换你有权限的社团，观察候选池如何按 clubId 聚合。",
        "再回到我的申请页，对照同一条记录在两端页面的不同呈现。",
        "结合时间安排和风险提醒，决定优先联系哪些候选人。",
      ]}
    >
      {requestedOutOfScope ? (
        <PanelCard title="已收敛到可管理范围" eyebrow="访问范围">
          <div className="rounded-[1.6rem] border border-line/70 bg-white/80 p-4 text-sm leading-7 text-muted">
            当前身份只能查看自己负责的社团，页面已自动切换到可管理范围内的社团。
          </div>
        </PanelCard>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-3">
        <PanelCard title="可见报名" eyebrow="报名概况">
          <p className="font-display text-5xl text-ink">{managedApplications.length}</p>
          <p className="mt-3 text-sm leading-7 text-muted">
            只有落在当前可管理社团里的报名记录，才会进入这个视图。
          </p>
        </PanelCard>
        <PanelCard title="立即联系" eyebrow="优先跟进">
          <p className="font-display text-5xl text-ink">
            {recruiterOverview.filter((candidate) => candidate.priority === "immediate").length}
          </p>
          <p className="mt-3 text-sm leading-7 text-muted">
            高分且时间冲突不重的候选人，会被提升到优先联系队列。
          </p>
        </PanelCard>
        <PanelCard title="可管理社团" eyebrow="权限范围">
          <p className="font-display text-5xl text-ink">{managedClubIds.length}</p>
          <p className="mt-3 text-sm leading-7 text-muted">
            当前 demo 身份只会暴露自己有权限管理的社团。
          </p>
        </PanelCard>
      </section>

      <PanelCard title="社团筛选" eyebrow="可管理社团">
        <div className="flex flex-wrap gap-3">
          {managedClubIds.map((clubId) => {
            const club = getClubById(clubId);
            const count = managedApplications.filter(
              (application) => application.clubId === clubId,
            ).length;
            const isActive = clubId === selectedClubId;

            return (
              <Link
                key={clubId}
                to={`/recruiter?clubId=${clubId}`}
                className={
                  isActive
                    ? "rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
                    : "rounded-full border border-line/80 px-5 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
                }
              >
                {club.name} · {count}
              </Link>
            );
          })}
        </div>
      </PanelCard>

      {candidateQueue.length > 0 ? (
        <>
          <PanelCard
            title={selectedClub ? `${selectedClub.name} 的候选人列表` : "候选人列表"}
            eyebrow="候选队列"
          >
            <div className="grid gap-4">
              {candidateQueue.map((candidate) => (
                <article
                  key={candidate.id}
                  className="rounded-[2rem] border border-line/75 bg-white/78 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] ${priorityClassNames[candidate.priority]}`}
                        >
                          {candidate.priorityLabel}
                        </span>
                        <span className="text-xs uppercase tracking-[0.28em] text-muted">
                          {candidate.status === "submitted" ? "已进入候选池" : candidate.status}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl">{candidate.name}</h3>
                      <p className="mt-2 text-sm leading-7 text-muted">
                        {candidate.personaTitle}
                      </p>
                    </div>
                    <div className="rounded-[1.4rem] bg-accent-soft px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">匹配分</p>
                      <p className="mt-1 font-display text-3xl">{candidate.score}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                    <div className="rounded-[1.5rem] border border-line/70 bg-surface p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">候选人标签</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {candidate.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-line/80 bg-white px-3 py-2 text-sm text-ink"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-7 text-muted">
                        可投入时段：{candidate.availability}
                      </p>
                      <p className="text-sm leading-7 text-muted">
                        报名时间：{candidate.submittedAt}
                      </p>
                    </div>

                    <div className="rounded-[1.5rem] border border-line/70 bg-white/80 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">推荐原因</p>
                      <p className="mt-3 text-sm leading-7 text-ink">{candidate.summary}</p>
                      <div className="mt-4 grid gap-3">
                        {candidate.reasonHighlights.map((reason) => (
                          <div
                            key={reason}
                            className="rounded-[1.2rem] border border-line/70 bg-surface px-4 py-3 text-sm leading-7 text-ink"
                          >
                            {reason}
                          </div>
                        ))}
                        {candidate.warningHighlights.map((warning) => (
                          <div
                            key={warning}
                            className="rounded-[1.2rem] border border-line/70 bg-[#fff6ef] px-4 py-3 text-sm leading-7 text-ink"
                          >
                            {warning}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </PanelCard>

          <PanelCard title="双边匹配价值" eyebrow="联动价值">
            <div className="grid gap-3 md:grid-cols-3">
              {[
                "新生侧先看到匹配分和理由，再决定是否一键报名。",
                "社团管理直接复用报名时的分数、标签和时间风险做候选人排序。",
                "两边页面都依赖同一份本地快照，刷新后不会丢。",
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
        </>
      ) : (
        <PanelCard
          title={selectedClub ? `${selectedClub.name} 暂无候选人` : "候选池还是空的"}
          eyebrow="暂无候选人"
        >
          <div className="rounded-[1.8rem] border border-dashed border-line/80 bg-white/80 p-6 text-sm leading-7 text-muted">
            <p>
              {otherClubApplicationsExist
                ? "当前浏览器里已经有报名记录，但这些记录不属于你可管理的社团，因此这里不会显示。"
                : selectedClub
                  ? `你可以管理 ${selectedClub.name}，但当前还没有该社团的报名快照。`
                  : "当前还没有任何可管理社团的报名快照。"}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to={selectedClubId ? `/clubs/${selectedClubId}` : "/applications"}
                className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
              >
                {selectedClubId ? "查看该社团详情" : "回到我的申请"}
              </Link>
              <Link
                to="/applications"
                className="rounded-full border border-line/80 px-5 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
              >
                查看我的申请
              </Link>
            </div>
          </div>
        </PanelCard>
      )}
    </PageScaffold>
  );
}
