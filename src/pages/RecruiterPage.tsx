import { Link, useSearchParams } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { PageScaffold } from "../components/layout/PageScaffold";
import { getClubById } from "../data/clubs";
import { useApplications } from "../features/applications/applicationsContext";
import { buildRecruiterCandidates } from "../features/applications/storage";
import { usePageTitle } from "../hooks/usePageTitle";

const priorityClassNames = {
  immediate: "bg-accent text-white",
  "follow-up": "bg-[#fff1db] text-ink",
  observe: "bg-surface text-ink",
};

export function RecruiterPage() {
  const [searchParams] = useSearchParams();
  const { applications } = useApplications();
  const appliedClubIds = Array.from(new Set(applications.map((application) => application.clubId)));
  const requestedClubId = searchParams.get("clubId");
  const selectedClubId =
    requestedClubId && appliedClubIds.includes(requestedClubId)
      ? requestedClubId
      : appliedClubIds[0] ?? "";
  const selectedClubApplications = applications.filter(
    (application) => application.clubId === selectedClubId,
  );
  const candidateQueue = buildRecruiterCandidates(selectedClubApplications);
  const recruiterOverview = buildRecruiterCandidates(applications);
  const selectedClub = selectedClubId ? getClubById(selectedClubId) : null;

  usePageTitle("社团侧");

  return (
    <PageScaffold
      eyebrow="Recruiter Route"
      title="社团侧候选人视图"
      description="社团侧会按报名社团读取同一份报名记录，展示匹配分、标签、联系优先级和风险提示，形成新生端与社团侧的双边联动。"
      routePath={selectedClubId ? `/recruiter?clubId=${selectedClubId}` : "/recruiter"}
      moduleHints={[
        "候选人列表不是手写假数据，而是从已报名记录实时派生出来的视图。",
        "联系优先级由匹配分和时间冲突等级共同决定，解释逻辑能直接讲清楚。",
        "标签、摘要和风险提醒与新生端申请页复用同一份快照，叙事完整闭环。",
      ]}
      nextSteps={[
        "先切换不同社团，观察候选池如何按 clubId 聚合。",
        "再回到我的申请页，对照同一条记录在两端页面的不同呈现。",
        "如果后续接后端，只需要替换存储层，不需要重写当前页面结构。",
      ]}
    >
      {applications.length > 0 ? (
        <>
          <section className="grid gap-6 xl:grid-cols-3">
            <PanelCard title="收到报名" eyebrow="Pipeline">
              <p className="font-display text-5xl text-ink">{applications.length}</p>
              <p className="mt-3 text-sm leading-7 text-muted">
                当前浏览器里提交的报名记录都会进入社团侧候选池。
              </p>
            </PanelCard>
            <PanelCard title="立即联系" eyebrow="Priority">
              <p className="font-display text-5xl text-ink">
                {recruiterOverview.filter((candidate) => candidate.priority === "immediate").length}
              </p>
              <p className="mt-3 text-sm leading-7 text-muted">
                高分且时间冲突不重的候选人，会被提升到优先联系队列。
              </p>
            </PanelCard>
            <PanelCard title="双边复用" eyebrow="Shared Signals">
              <p className="font-display text-5xl text-ink">{appliedClubIds.length}</p>
              <p className="mt-3 text-sm leading-7 text-muted">
                已报名社团会共享同一份匹配分、标签和理由快照。
              </p>
            </PanelCard>
          </section>

          <PanelCard title="社团筛选" eyebrow="Club Queue">
            <div className="flex flex-wrap gap-3">
              {appliedClubIds.map((clubId) => {
                const club = getClubById(clubId);
                const count = applications.filter((application) => application.clubId === clubId).length;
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

          <PanelCard
            title={selectedClub ? `${selectedClub.name} 的候选人列表` : "候选人列表"}
            eyebrow="Candidate Queue"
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
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">Score</p>
                      <p className="mt-1 font-display text-3xl">{candidate.score}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                    <div className="rounded-[1.5rem] border border-line/70 bg-surface p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">Candidate Tags</p>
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
                      <p className="text-xs uppercase tracking-[0.24em] text-muted">
                        Why This Candidate
                      </p>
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

          <PanelCard title="双边匹配价值" eyebrow="Bilateral View">
            <div className="grid gap-3 md:grid-cols-3">
              {[
                "新生侧先看到匹配分和理由，再决定是否一键报名。",
                "社团侧直接复用报名时的分数、标签和时间风险做候选人排序。",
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
        <PanelCard title="候选池还是空的" eyebrow="Empty State">
          <div className="rounded-[1.8rem] border border-dashed border-line/80 bg-white/80 p-6 text-sm leading-7 text-muted">
            <p>
              先在社团详情页完成报名，社团侧才会出现候选人卡片。当前页面只展示真实报名生成的候选池，不再使用手写假列表。
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/clubs/robotics-lab"
                className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
              >
                去报名一个社团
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
