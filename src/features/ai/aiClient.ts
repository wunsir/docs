import { browserAiClient } from "./browserAiClient";
import { AiClientError, type AiAnalysisRequest, type AiAnalysisResult, type AiClient, type AiSettings } from "./types";

export const disabledAiClient: AiClient = {
  async analyze() {
    throw new AiClientError("disabled", "AI 深度分析当前未开启。");
  },
};

export function hasAiConfiguration(settings: AiSettings) {
  return Boolean(settings.baseUrl.trim() && settings.model.trim() && settings.apiKey.trim());
}

export function getAiClient(_settings: AiSettings): AiClient {
  return browserAiClient;
}

export async function runAiAnalysis(
  settings: AiSettings,
  request: AiAnalysisRequest,
): Promise<AiAnalysisResult> {
  if (!settings.enabled) {
    throw new AiClientError("disabled", "AI 深度分析已关闭，当前页面继续展示规则版结果。");
  }

  if (!hasAiConfiguration(settings)) {
    throw new AiClientError(
      "missing-config",
      "请先填写 API Key、Base URL 和 Model。配置只会保存在当前浏览器本地。",
    );
  }

  return getAiClient(settings).analyze(request, settings);
}
