import { Link, useNavigate, useParams } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { PageScaffold } from "../components/layout/PageScaffold";
import { getClubById } from "../data/clubs";
import { useApplications } from "../features/applications/applicationsContext";
import { formatApplicationTimestamp } from "../features/applications/storage";
import { formatTimeSlots } from "../features/matching/labels";
import { useMatching } from "../features/matching/matchingContext";
import { usePageTitle } from "../hooks/usePageTitle";

export function ClubDetailPage() {
  const navigate = useNavigate();
  const { clubId = "robotics-lab" } = useParams();
  const club = getClubById(clubId);
  const { bundle } = useMatching();
  const match = bundle.matches.find((item) => item.club.id === club.id);
  const { applyToMatch, getApplication } = useApplications();
  const existingApplication = getApplication(club.id);

  usePageTitle("社团详情");

  function handleApply() {
    if (existingApplication) {
      navigate("/applications");
      return;
    }

    if (match) {
      applyToMatch(match);
    }

    navigate("/applications");
  }

  return (
    <PageScaffold
      eyebrow="Club Detail"
      title={`${club.name} · 报名与匹配详情`}
      description="这一页会把社团画像、你的规则匹配结果和一键报名动作放在同一个视图里。报名后，当前匹配快照会同步进入“我的申请”和社团侧候选池。"
      routePath={`/clubs/${clubId}`}
      moduleHints={[
        "社团介绍、活动方式、收益与风险都来自同一份社团画像数据。",
        "匹配分、理由和时间诊断来自你刚才的测评结果，而不是固定文案。",
        "一键报名会把当前快照写入本地浏览器，刷新页面后仍能继续演示。",
      ]}
      nextSteps={[
        "先看你为什么适合这个社团，再决定是否立即报名。",
        "报名后切去“我的申请”，确认匹配分快照已经保留。",
        "再到“社团侧”查看这个社团收到的候选人视图。",
      ]}
    >
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <PanelCard
          title={club.slogan}
          eyebrow={club.category}
          actions={
            <button
              type="button"
              onClick={handleApply}
              disabled={!match}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float transition disabled:cursor-not-allowed disabled:bg-accent/45"
            >
              {existingApplication ? "已报名，查看申请" : "一键报名"}
            </button>
          }
        >
          <div className="grid gap-4 text-sm leading-7 text-muted">
            <p>{club.description}</p>
            <p>社团氛围：{club.vibe.summary}</p>
            <p>
              时间投入：每周 {club.weeklyHoursRange[0]}-{club.weeklyHoursRange[1]} 小时，常规活动在
              {formatTimeSlots(club.activitySlots)}
            </p>
            <div className="rounded-[1.5rem] border border-line/75 bg-surface-strong p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted">Typical Activities</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {club.typicalActivities.map((activity) => (
                  <span
                    key={activity}
                    className="rounded-full border border-line/70 bg-white px-4 py-2 text-sm text-ink"
                  >
                    {activity}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-line/75 bg-white/85 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted">Application Status</p>
              <p className="mt-3 text-sm leading-7 text-ink">
                {existingApplication
                  ? `你已于 ${formatApplicationTimestamp(existingApplication.submittedAt)} 提交报名，当前保留的匹配分为 ${existingApplication.matchScore}。`
                  : club.applicationTip}
              </p>
              <p className="mt-2 text-sm leading-7 text-muted">
                报名信息仅保存在本地浏览器，用于“我的申请”和社团侧候选池联动演示。
              </p>
            </div>
          </div>
        </PanelCard>

        <PanelCard title="适合人群与提醒" eyebrow="Signals">
          <div className="flex flex-wrap gap-3">
            {club.suitableFor.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line/80 bg-white/80 px-4 py-2 text-sm text-ink"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-5 rounded-[1.6rem] border border-line/75 bg-white/75 p-4 text-sm leading-7 text-muted">
            <p className="font-medium text-ink">收益：{club.benefits.join(" / ")}</p>
            <p className="mt-3">注意：{club.risks.join(" / ")}</p>
          </div>
        </PanelCard>
      </section>

      {match ? (
        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <PanelCard title="与你的匹配理由" eyebrow="Rule Output">
            <div className="grid gap-3">
              {match.reasons.map((reason) => (
                <div
                  key={reason}
                  className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3 text-sm leading-7 text-ink"
                >
                  {reason}
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {match.fitDimensions.map((dimension) => (
                <div
                  key={dimension.id}
                  className="rounded-[1.4rem] border border-line/70 bg-surface px-4 py-3"
                >
                  <p className="text-xs uppercase tracking-[0.24em] text-muted">{dimension.label}</p>
                  <p className="mt-2 font-display text-2xl">{dimension.score}</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{dimension.summary}</p>
                </div>
              ))}
            </div>
          </PanelCard>

          <PanelCard title="风险与时间诊断" eyebrow="Diagnostics">
            <div className="rounded-[1.5rem] border border-line/70 bg-accent-soft p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-muted">Match Score</p>
              <p className="mt-2 font-display text-4xl text-ink">{match.score}</p>
              <p className="mt-3 text-sm leading-7 text-muted">{match.timeFit.label}</p>
              <p className="mt-2 text-sm leading-7 text-muted">{match.timeFit.summary}</p>
            </div>
            <div className="mt-5 grid gap-3">
              {match.warnings.length > 0 ? (
                match.warnings.map((warning) => (
                  <div
                    key={warning}
                    className="rounded-[1.4rem] border border-line/70 bg-[#fff6ef] px-4 py-3 text-sm leading-7 text-ink"
                  >
                    {warning}
                  </div>
                ))
              ) : (
                <div className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3 text-sm leading-7 text-ink">
                  当前没有明显硬冲突，按正常节奏试运行即可。
                </div>
              )}
            </div>
            <div className="mt-5 rounded-[1.5rem] border border-line/70 bg-white/80 p-4 text-sm leading-7 text-muted">
              <p className="font-medium text-ink">双边联动说明</p>
              <p className="mt-2">
                这里展示的匹配分、理由和时间诊断，会在报名时一并保存，并被“我的申请”和社团侧候选人页复用。
              </p>
              <Link
                to={existingApplication ? `/recruiter?clubId=${club.id}` : "/applications"}
                className="mt-4 inline-flex rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
              >
                {existingApplication ? "切到社团侧查看候选人" : "先查看我的申请"}
              </Link>
            </div>
          </PanelCard>
        </section>
      ) : null}
    </PageScaffold>
  );
}
