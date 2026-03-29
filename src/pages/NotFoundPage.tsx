import { Link } from "react-router-dom";
import { PanelCard } from "../components/cards/PanelCard";
import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("页面不存在");

  return (
    <div className="space-y-6">
      <PanelCard title="未找到对应页面" eyebrow="404">
        <p className="max-w-2xl text-base leading-8 text-muted">
          你访问的页面不存在或地址已变更。返回首页后，可以继续使用测评、推荐和报名流程。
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
