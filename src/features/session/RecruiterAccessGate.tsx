import type { PropsWithChildren } from "react";
import { Link } from "react-router-dom";
import { PanelCard } from "../../components/cards/PanelCard";
import { PageScaffold } from "../../components/layout/PageScaffold";
import { getClubById } from "../../data/clubs";
import { usePageTitle } from "../../hooks/usePageTitle";
import { useDemoSession } from "./demoSessionContext";

function RecruiterAccessDeniedPage() {
  const { profiles, switchProfile } = useDemoSession();
  const firstAdminProfile = profiles.find((profile) => profile.adminClubIds.length > 0);
  const manageableClubs =
    firstAdminProfile?.adminClubIds.map((clubId) => getClubById(clubId).name) ?? [];
  const nextSteps = [
    "保持学生身份时，仍可完整体验测评、推荐、报名和申请查看主流程。",
    firstAdminProfile
      ? `如需演示社团管理，请先切换到“${firstAdminProfile.label}”。`
      : "如需演示社团管理，请切换到具备额外权限的负责人身份。",
    manageableClubs.length > 0
      ? `切换后只会看到 ${manageableClubs.join("、")} 的候选池。`
      : "切换后只会看到当前身份有权限管理的社团。",
  ];

  usePageTitle("社团管理权限");

  return (
    <PageScaffold
      eyebrow="权限受限"
      title="当前身份不能进入社团管理"
      description="这个 demo 不做真实登录。所有人默认都是学生；只有额外配置了 clubAdmin 权限的身份，才会显示并进入社团管理视图。"
      moduleHints={[
        "你访问的是 /recruiter，但当前身份没有任何可管理社团。",
        "页面不会伪装成 404，也不会静默空白，而是直接解释受限原因。",
        "本地的匹配结果和报名记录仍然保留，不会因为权限提示丢失。",
      ]}
      nextSteps={nextSteps}
    >
      <PanelCard title="如何继续演示" eyebrow="Demo 切换">
        <p className="text-sm leading-7 text-muted">
          负责人仍然是学生，只是额外拥有指定社团的管理权限。切换身份后，这个路由会直接展示对应社团的候选池。
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {firstAdminProfile ? (
            <button
              type="button"
              onClick={() => switchProfile(firstAdminProfile.id)}
              className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
            >
              切换到 {firstAdminProfile.label}
            </button>
          ) : null}
          <Link
            to="/applications"
            className="rounded-full border border-line/80 px-5 py-3 text-sm text-muted transition hover:border-accent hover:text-ink"
          >
            回到我的申请
          </Link>
        </div>
      </PanelCard>
    </PageScaffold>
  );
}

export function RecruiterAccessGate({ children }: PropsWithChildren) {
  const { hasClubAdminAccess } = useDemoSession();

  if (!hasClubAdminAccess) {
    return <RecruiterAccessDeniedPage />;
  }

  return <>{children}</>;
}
