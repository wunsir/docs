import { AiClientError, type AiAnalysisRequest, type AiAnalysisResult, type AiClient } from "./types";

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?:
        | string
        | Array<{
            type?: string;
            text?: string;
          }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

const REQUEST_TIMEOUT_MS = 20000;

function stripCodeFence(value: string) {
  return value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
}

function extractJsonCandidate(value: string) {
  const start = value.indexOf("{");
  const end = value.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  return value.slice(start, end + 1);
}

function normalizeBullets(input: unknown) {
  if (!Array.isArray(input)) {
    return [] as string[];
  }

  return input
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, 4);
}

function fallbackSummary(rawText: string) {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines[0] ?? "AI 已返回内容，但未能整理成结构化摘要。";
}

function fallbackBullets(rawText: string) {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.、)\s]+/, "").trim())
    .filter(Boolean)
    .slice(1, 5);
}

export function resolveChatCompletionsUrl(baseUrl: string) {
  const normalized = baseUrl.trim().replace(/\/+$/, "");

  if (normalized.endsWith("/chat/completions")) {
    return normalized;
  }

  return `${normalized}/chat/completions`;
}

function extractContent(response: ChatCompletionResponse) {
  const content = response.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => part.text?.trim() ?? "")
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  return "";
}

export function parseAiResponse(
  rawContent: string,
  request: AiAnalysisRequest,
  model: string,
): AiAnalysisResult {
  const cleaned = stripCodeFence(rawContent);
  const candidate = extractJsonCandidate(cleaned) ?? cleaned;

  try {
    const parsed = JSON.parse(candidate) as Partial<AiAnalysisResult>;

    if (typeof parsed.summary === "string") {
      return {
        kind: request.kind,
        summary: parsed.summary.trim(),
        bullets: normalizeBullets(parsed.bullets),
        model,
        generatedAt: new Date().toISOString(),
        rawText: cleaned,
      };
    }
  } catch {
    // Fallback to line parsing below for non-JSON compatible providers.
  }

  return {
    kind: request.kind,
    summary: fallbackSummary(cleaned),
    bullets: fallbackBullets(cleaned),
    model,
    generatedAt: new Date().toISOString(),
    rawText: cleaned,
  };
}

export const browserAiClient: AiClient = {
  async analyze(request, settings) {
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(resolveChatCompletionsUrl(settings.baseUrl), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey.trim()}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: settings.model.trim(),
          temperature: 0.4,
          max_tokens: 500,
          messages: [
            {
              role: "system",
              content: request.systemPrompt,
            },
            {
              role: "user",
              content: request.userPrompt,
            },
          ],
        }),
      });

      const payload = (await response.json().catch(() => null)) as ChatCompletionResponse | null;

      if (!response.ok) {
        throw new AiClientError(
          "network",
          payload?.error?.message ??
            `AI 请求失败（${response.status} ${response.statusText || "request failed"}）。`,
        );
      }

      const rawContent = payload ? extractContent(payload) : "";
      if (!rawContent) {
        throw new AiClientError("invalid-response", "AI 返回内容为空，当前仅保留规则版解释。");
      }

      return parseAiResponse(rawContent, request, settings.model.trim());
    } catch (error) {
      if (error instanceof AiClientError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw new AiClientError("network", "AI 请求超时，当前仅影响增强卡片，不影响主页面。");
      }

      throw new AiClientError(
        "network",
        "当前浏览器无法直连该模型接口，可能是网络或 CORS 限制。规则结果仍然可用。",
      );
    } finally {
      globalThis.clearTimeout(timeoutId);
    }
  },
};
