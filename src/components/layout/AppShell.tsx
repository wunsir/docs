import { NavLink, Outlet, useLocation } from "react-router-dom";
import { navRoutes } from "../../app/routes";
import { cn } from "../../utils/cn";
import { AiSettingsPanel } from "../ai/AiSettingsPanel";

function getCurrentRoute(pathname: string) {
  return (
    navRoutes.find((route) => {
      if (route.to === "/") {
        return pathname === "/";
      }

      if (route.to.startsWith("/clubs/")) {
        return pathname.startsWith("/clubs/");
      }

      return pathname === route.to;
    }) ?? navRoutes[0]
  );
}

type RouteStatusCardProps = {
  pathname: string;
  compact?: boolean;
};

function RouteStatusCard({ pathname, compact = false }: RouteStatusCardProps) {
  const currentRoute = getCurrentRoute(pathname);

  return (
    <div
      className={cn(
        "rounded-[1.8rem] border border-line/80 bg-surface-strong text-sm text-muted",
        compact ? "p-4" : "p-4",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-sm text-ink">当前路由</span>
        <span className="rounded-full bg-accent px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-white">
          HashRouter
        </span>
      </div>
      <p className="mt-3 font-display text-lg text-ink">{currentRoute.label}</p>
      <p className="mt-2 break-all font-mono text-xs text-ink">{pathname}</p>
      <p className="mt-3 leading-6">
        GitHub Pages 通过 `#` 路由规避静态托管子路径刷新 404，部署到仓库子目录也能稳定打开。
      </p>
    </div>
  );
}

type NavigationProps = {
  mobile?: boolean;
};

function Navigation({ mobile = false }: NavigationProps) {
  return (
    <nav className={cn("gap-2", mobile ? "flex overflow-x-auto pb-1" : "grid")}>
      {navRoutes.map((route) => (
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
          <div className="flex items-center justify-between gap-3">
            <span className={cn("font-display", mobile ? "text-sm" : "text-base")}>{route.label}</span>
            <span className="rounded-full border border-line/80 px-2 py-1 text-[10px] uppercase tracking-[0.24em] text-muted">
              Route
            </span>
          </div>
          <p className={cn("mt-2 leading-6 text-muted", mobile ? "text-xs" : "text-sm")}>
            {route.summary}
          </p>
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(15,154,134,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(242,106,75,0.14),_transparent_24%),radial-gradient(circle_at_bottom_left,_rgba(244,157,55,0.14),_transparent_24%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1580px] flex-col gap-6 px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <div className="lg:hidden">
          <section className="overflow-hidden rounded-[2rem] border border-line/70 bg-surface/90 shadow-panel backdrop-blur">
            <div className="grid gap-4 px-4 py-5">
              <div className="rounded-[1.7rem] border border-line/80 bg-white/75 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-[11px] uppercase tracking-[0.36em] text-accent">
                      Demo Ready
                    </p>
                    <h1 className="mt-2 font-display text-2xl leading-tight">社团招新智能匹配平台</h1>
                  </div>
                  <span className="rounded-full border border-line/80 bg-accent-soft px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-accent">
                    Pages
                  </span>
                </div>
                <p className="mt-3 text-sm leading-7 text-muted">
                  先用规则引擎稳定给出推荐，再用 AI 单独增强解释；不配 Key 也不影响完整演示。
                </p>
              </div>

              <Navigation mobile />

              <details className="rounded-[1.7rem] border border-line/80 bg-white/75 p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-xs uppercase tracking-[0.32em] text-muted">
                      Mobile Tools
                    </p>
                    <p className="mt-2 font-display text-lg text-ink">AI 设置与部署说明</p>
                  </div>
                  <span className="rounded-full border border-line/80 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-muted">
                    展开
                  </span>
                </summary>
                <div className="mt-4 grid gap-4">
                  <RouteStatusCard pathname={location.pathname} compact />
                  <AiSettingsPanel />
                </div>
              </details>
            </div>
          </section>
        </div>

        <aside className="hidden w-full shrink-0 lg:sticky lg:top-6 lg:block lg:h-[calc(100vh-3rem)] lg:w-[320px]">
          <div className="flex h-full flex-col gap-4 rounded-5xl border border-line/70 bg-surface/85 p-5 shadow-panel backdrop-blur">
            <div className="rounded-[2rem] border border-line/80 bg-white/70 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-xs uppercase tracking-[0.36em] text-accent">
                    Demo Ready
                  </p>
                  <h1 className="mt-3 font-display text-3xl leading-tight">社团招新智能匹配平台</h1>
                </div>
                <span className="rounded-full border border-line/80 bg-accent-soft px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-accent">
                  Pure Frontend
                </span>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted">
                主流程保持纯前端可跑通，推荐排序由规则引擎稳定输出，AI 只作为可选增强层单独挂载。
              </p>
            </div>

            <Navigation />

            <AiSettingsPanel />
            <RouteStatusCard pathname={location.pathname} />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
