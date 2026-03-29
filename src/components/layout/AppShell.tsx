import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { navRoutes, type NavRoute } from "../../app/routes";
import { getClubById } from "../../data/clubs";
import { useDemoSession } from "../../features/session/demoSessionContext";
import { cn } from "../../utils/cn";
import { AiSettingsPanel } from "../ai/AiSettingsPanel";

type NavigationProps = {
  mobile?: boolean;
  routes: NavRoute[];
};

function Navigation({ mobile = false, routes }: NavigationProps) {
  return (
    <nav className={cn("gap-2", mobile ? "flex overflow-x-auto pb-1" : "grid")}>
      {routes.map((route, index) => (
        <NavLink
          key={route.to}
          to={route.to}
          className={({ isActive }) =>
            cn(
              "group border transition-all",
              mobile
                ? "min-w-[126px] shrink-0 rounded-[1.35rem] px-4 py-3"
                : "rounded-[1.6rem] px-4 py-3",
              isActive
                ? "border-accent/30 bg-accent-soft text-ink shadow-float"
                : "border-line/80 bg-white/55 hover:border-accent/25 hover:bg-white/80",
            )
          }
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className={cn("font-display", mobile ? "text-sm" : "text-base")}>{route.label}</span>
              <p className={cn("mt-2 leading-6 text-muted", mobile ? "text-xs" : "text-sm")}>
                {route.summary}
              </p>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line/80 bg-white/80 text-xs font-semibold text-muted">
              {index + 1}
            </span>
          </div>
        </NavLink>
      ))}
    </nav>
  );
}

type DemoIdentitySwitcherProps = {
  compact?: boolean;
};

function DemoIdentitySwitcher({ compact = false }: DemoIdentitySwitcherProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeView, hasClubAdminAccess, managedClubIds, profile, profiles, switchProfile } =
    useDemoSession();
  const managedClubNames = managedClubIds.map((clubId) => getClubById(clubId).name);

  function handleStudentView() {
    if (location.pathname === "/recruiter") {
      navigate("/applications");
    }
  }

  function handleRecruiterView() {
    if (!hasClubAdminAccess) {
      return;
    }

    const targetClubId = managedClubIds[0];
    navigate(targetClubId ? `/recruiter?clubId=${targetClubId}` : "/recruiter");
  }

  return (
    <section
      className={cn(
        "rounded-[1.9rem] border border-line/80 bg-white/75",
        compact ? "p-4" : "p-5",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[11px] uppercase tracking-[0.34em] text-muted">
            身份 / 视角
          </p>
          <h2 className={cn("mt-3 font-display leading-tight text-ink", compact ? "text-xl" : "text-2xl")}>
            基础身份始终是学生
          </h2>
        </div>
        <span className="rounded-full border border-line/80 bg-surface px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-muted">
          {activeView === "recruiter" ? "社团管理视角" : "学生视角"}
        </span>
      </div>
      <p className="mt-3 text-sm leading-7 text-muted">
        当前身份：{profile.label}。负责人仍是学生，只是额外拥有指定社团的管理权限。
      </p>

      <div className="mt-4 grid gap-2">
        {profiles.map((option) => {
          const isActive = option.id === profile.id;
          const clubNames = option.adminClubIds.map((clubId) => getClubById(clubId).name);

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => switchProfile(option.id)}
              className={cn(
                "rounded-[1.4rem] border px-4 py-3 text-left transition-all",
                isActive
                  ? "border-accent/30 bg-accent-soft shadow-float"
                  : "border-line/80 bg-white/80 hover:border-accent/25 hover:bg-white",
              )}
            >
              <p className="text-sm font-semibold text-ink">{option.label}</p>
              <p className="mt-1 text-xs leading-6 text-muted">
                {clubNames.length > 0 ? `可管理：${clubNames.join("、")}` : "仅学生端权限"}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleStudentView}
          className={cn(
            "rounded-full border px-4 py-3 text-sm font-semibold transition-all",
            activeView === "student"
              ? "border-ink bg-ink text-white"
              : "border-line/80 bg-white/80 text-ink hover:border-ink",
          )}
        >
          学生视角
        </button>
        <button
          type="button"
          onClick={handleRecruiterView}
          disabled={!hasClubAdminAccess}
          className={cn(
            "rounded-full border px-4 py-3 text-sm font-semibold transition-all",
            activeView === "recruiter"
              ? "border-accent bg-accent text-white"
              : "border-line/80 bg-white/80 text-ink hover:border-accent",
            !hasClubAdminAccess && "cursor-not-allowed border-line/70 bg-surface text-muted",
          )}
        >
          社团管理
        </button>
      </div>

      <p className="mt-3 text-xs leading-6 text-muted">
        {hasClubAdminAccess
          ? `当前可管理：${managedClubNames.join("、")}。`
          : "当前身份没有社团管理权限，入口会隐藏；直接访问时会看到清晰提示。"}
      </p>
    </section>
  );
}

type ProductIntroProps = {
  compact?: boolean;
};

function ProductIntro({ compact = false }: ProductIntroProps) {
  return (
    <div className={cn("rounded-[1.9rem] border border-line/80 bg-white/75", compact ? "p-4" : "p-5")}>
      <p className="font-display text-[11px] uppercase tracking-[0.34em] text-accent">校园社团匹配平台</p>
      <h1 className={cn("mt-3 font-display leading-tight text-ink", compact ? "text-2xl" : "text-3xl")}>
        用更清晰的方式找到适合自己的社团
      </h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        完成测评后即可查看画像、推荐、详情、申请记录和社团管理候选人视图，主流程始终保持可用。
      </p>
    </div>
  );
}

function OptionalAiTools() {
  return (
    <details className="rounded-[1.7rem] border border-line/80 bg-white/75 p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">可选增强</p>
          <p className="mt-2 font-display text-lg text-ink">AI 分析设置</p>
        </div>
        <span className="rounded-full border border-line/80 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-muted">
          展开
        </span>
      </summary>
      <p className="mt-4 text-sm leading-7 text-muted">
        AI 只增强画像和推荐页的文字分析，不影响测评、推荐、报名和社团管理主流程。
      </p>
      <div className="mt-4">
        <AiSettingsPanel />
      </div>
    </details>
  );
}

export function AppShell() {
  const location = useLocation();
  const { activeView, hasClubAdminAccess, setActiveView } = useDemoSession();
  const visibleRoutes = navRoutes.filter(
    (route) => route.access !== "club-admin" || hasClubAdminAccess,
  );

  useEffect(() => {
    const nextView = location.pathname === "/recruiter" && hasClubAdminAccess ? "recruiter" : "student";

    if (activeView !== nextView) {
      setActiveView(nextView);
    }
  }, [activeView, hasClubAdminAccess, location.pathname, setActiveView]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-canvas text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(15,154,134,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(242,106,75,0.14),_transparent_24%),radial-gradient(circle_at_bottom_left,_rgba(244,157,55,0.14),_transparent_24%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1580px] flex-col gap-6 px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <div className="lg:hidden">
          <section className="overflow-hidden rounded-[2rem] border border-line/70 bg-surface/90 shadow-panel backdrop-blur">
            <div className="grid gap-4 px-4 py-5">
              <ProductIntro compact />
              <DemoIdentitySwitcher compact />
              <Navigation mobile routes={visibleRoutes} />
              <OptionalAiTools />
            </div>
          </section>
        </div>

        <aside className="hidden w-full shrink-0 lg:block lg:w-[300px] lg:self-start lg:sticky lg:top-6">
          <div className="grid gap-4 rounded-5xl border border-line/70 bg-surface/85 p-5 shadow-panel backdrop-blur">
            <ProductIntro />
            <DemoIdentitySwitcher />
            <Navigation routes={visibleRoutes} />
            <OptionalAiTools />
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
