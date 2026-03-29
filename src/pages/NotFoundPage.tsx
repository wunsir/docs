import { Link } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("页面不存在");

  return (
    <div className="space-y-6">
      <PanelCard title="未找到对应页面" eyebrow="404">
        <p className="max-w-2xl text-base leading-8 text-muted">
          当前路由不在阶段 1 的骨架范围内。HashRouter 已启用，返回首页后可以继续访问已配置的页面入口。
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float"
        >
          返回首页
        </Link>
      </PanelCard>
    </div>
  );
}
