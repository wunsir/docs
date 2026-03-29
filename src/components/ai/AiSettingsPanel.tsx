import { PanelCard } from "../cards/PanelCard";
import { useAiSettings } from "../../features/settings/aiSettingsContext";

function buildStatusLabel(enabled: boolean, hasConfiguration: boolean) {
  if (!enabled) {
    return "AI 已关闭";
  }

  if (!hasConfiguration) {
    return "待补全配置";
  }

  return "AI 可用";
}

export function AiSettingsPanel() {
  const { settings, updateSettings, resetSettings, hasConfiguration } = useAiSettings();
  const statusLabel = buildStatusLabel(settings.enabled, hasConfiguration);

  return (
    <PanelCard
      title="AI 设置"
      eyebrow="BYOK"
      actions={
        <span className="rounded-full border border-line/80 bg-white/80 px-3 py-2 text-xs uppercase tracking-[0.24em] text-muted">
          {statusLabel}
        </span>
      }
    >
      <div className="grid gap-4">
        <div className="rounded-[1.6rem] border border-line/75 bg-[#fff6ef] p-4 text-sm leading-7 text-muted">
          API Key、Base URL 和 Model 仅保存在当前浏览器的 `localStorage`，不会写入仓库、环境文件或页面源码。
        </div>

        <label className="rounded-[1.6rem] border border-line/75 bg-white/75 p-4">
          <span className="text-xs uppercase tracking-[0.24em] text-muted">AI Deep Analysis</span>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-sm leading-7 text-ink">开启用户画像与推荐结果的 AI 深度分析</span>
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(event) => updateSettings({ enabled: event.target.checked })}
              className="h-5 w-5 rounded border-line/80 text-accent focus:ring-accent"
            />
          </div>
        </label>

        <label className="grid gap-2">
          <span className="text-xs uppercase tracking-[0.24em] text-muted">Base URL</span>
          <input
            type="text"
            value={settings.baseUrl}
            onChange={(event) => updateSettings({ baseUrl: event.target.value })}
            placeholder="https://api.openai.com/v1"
            className="rounded-[1.4rem] border border-line/80 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-xs uppercase tracking-[0.24em] text-muted">Model</span>
          <input
            type="text"
            value={settings.model}
            onChange={(event) => updateSettings({ model: event.target.value })}
            placeholder="gpt-4o-mini"
            className="rounded-[1.4rem] border border-line/80 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-xs uppercase tracking-[0.24em] text-muted">API Key</span>
          <input
            type="password"
            autoComplete="off"
            value={settings.apiKey}
            onChange={(event) => updateSettings({ apiKey: event.target.value })}
            placeholder="sk-..."
            className="rounded-[1.4rem] border border-line/80 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-6 text-muted">
            当前通过 `browserAiClient` 在浏览器中直连兼容 OpenAI 的接口；后续接代理时不需要重写页面。
          </p>
          <button
            type="button"
            onClick={resetSettings}
            className="rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
          >
            清空本地配置
          </button>
        </div>
      </div>
    </PanelCard>
  );
}
