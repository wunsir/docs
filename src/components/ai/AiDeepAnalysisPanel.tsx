import { useEffect, useRef, useState } from "react";
import { runAiAnalysis } from "../../features/ai/aiClient";
import type { AiAnalysisRequest, AiAnalysisResult } from "../../features/ai/types";
import { useAiSettings } from "../../features/settings/aiSettingsContext";
import { PanelCard } from "../cards/PanelCard";

type AnalysisStatus = "idle" | "loading" | "success" | "error";

type AiDeepAnalysisPanelProps = {
  eyebrow: string;
  title: string;
  description: string;
  buildRequest: () => AiAnalysisRequest;
};

function formatGeneratedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return value;
  }

  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
}

function buildConfigHint(enabled: boolean, hasConfiguration: boolean) {
  if (!enabled) {
    return "AI 深度分析默认关闭。主页面继续使用规则画像和规则推荐，不会受影响。";
  }

  if (!hasConfiguration) {
    return "已开启 AI，但还缺少 API Key、Base URL 或 Model。补齐后即可单独生成增强分析。";
  }

  return "当前配置已就绪。点击按钮后会用 browserAiClient 直连接口，只刷新当前分析卡片。";
}

export function AiDeepAnalysisPanel({
  eyebrow,
  title,
  description,
  buildRequest,
}: AiDeepAnalysisPanelProps) {
  const { settings, hasConfiguration } = useAiSettings();
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [result, setResult] = useState<AiAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const requestIdRef = useRef(0);

  useEffect(() => {
    setStatus("idle");
    setResult(null);
    setErrorMessage("");
  }, [settings.apiKey, settings.baseUrl, settings.enabled, settings.model]);

  const ready = settings.enabled && hasConfiguration;

  async function handleGenerate() {
    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;
    setStatus("loading");
    setErrorMessage("");

    try {
      const analysis = await runAiAnalysis(settings, buildRequest());
      if (requestIdRef.current !== currentRequestId) {
        return;
      }

      setResult(analysis);
      setStatus("success");
    } catch (error) {
      if (requestIdRef.current !== currentRequestId) {
        return;
      }

      setStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : "AI 增强分析暂时不可用，当前继续展示规则版内容。",
      );
    }
  }

  return (
    <PanelCard
      title={title}
      eyebrow={eyebrow}
      actions={
        ready ? (
          <button
            type="button"
            onClick={handleGenerate}
            disabled={status === "loading"}
            className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-float transition disabled:cursor-not-allowed disabled:bg-accent/45"
          >
            {status === "loading" ? "分析中..." : status === "success" ? "重新生成" : "生成 AI 深度分析"}
          </button>
        ) : (
          <span className="rounded-full border border-line/80 bg-white/80 px-3 py-2 text-xs uppercase tracking-[0.24em] text-muted">
            Rule Fallback
          </span>
        )
      }
    >
      <div className="grid gap-4">
        <div className="rounded-[1.5rem] border border-line/70 bg-white/80 p-4 text-sm leading-7 text-muted">
          <p>{description}</p>
          <p className="mt-3 text-ink">{buildConfigHint(settings.enabled, hasConfiguration)}</p>
        </div>

        {status === "loading" ? (
          <div className="rounded-[1.5rem] border border-line/70 bg-accent-soft p-4 text-sm leading-7 text-ink">
            正在请求 AI 深度分析。这个请求只影响当前卡片，不会阻塞规则结果展示。
          </div>
        ) : null}

        {status === "error" ? (
          <div className="rounded-[1.5rem] border border-line/70 bg-[#fff6ef] p-4 text-sm leading-7 text-ink">
            <p className="font-medium">AI 卡片已单独降级</p>
            <p className="mt-2">{errorMessage}</p>
            {ready ? (
              <button
                type="button"
                onClick={handleGenerate}
                className="mt-4 rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink"
              >
                重试一次
              </button>
            ) : null}
          </div>
        ) : null}

        {status === "success" && result ? (
          <div className="grid gap-4">
            <div className="rounded-[1.5rem] border border-line/70 bg-surface-strong p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">AI Summary</p>
                <span className="rounded-full border border-line/80 bg-white/85 px-3 py-2 text-xs uppercase tracking-[0.2em] text-muted">
                  {result.model} · {formatGeneratedAt(result.generatedAt)}
                </span>
              </div>
              <p className="mt-3 text-sm leading-7 text-ink">{result.summary}</p>
            </div>

            <div className="grid gap-3">
              {result.bullets.map((bullet) => (
                <div
                  key={bullet}
                  className="rounded-[1.4rem] border border-line/70 bg-white/80 px-4 py-3 text-sm leading-7 text-ink"
                >
                  {bullet}
                </div>
              ))}
            </div>

            <div className="rounded-[1.4rem] border border-line/70 bg-white/70 px-4 py-3 text-sm leading-7 text-muted">
              AI 只增强解释表达，不改变规则引擎已经确定的排序、分数和推荐名单。
            </div>
          </div>
        ) : null}
      </div>
    </PanelCard>
  );
}
