import { afterEach, describe, expect, it, vi } from "vitest";
import { runAiAnalysis } from "./aiClient";
import { browserAiClient, parseAiResponse, resolveChatCompletionsUrl } from "./browserAiClient";
import type { AiAnalysisRequest, AiSettings } from "./types";

const readySettings: AiSettings = {
  enabled: true,
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  apiKey: "sk-test",
};

const request: AiAnalysisRequest = {
  kind: "persona",
  systemPrompt: "system",
  userPrompt: "user",
};

describe("aiClient", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects analysis when required browser config is missing", async () => {
    await expect(
      runAiAnalysis(
        {
          ...readySettings,
          apiKey: "",
        },
        request,
      ),
    ).rejects.toThrow("请先填写 API Key、Base URL 和 Model");
  });

  it("builds a chat completions url from compatible base urls", () => {
    expect(resolveChatCompletionsUrl("https://api.openai.com/v1")).toBe(
      "https://api.openai.com/v1/chat/completions",
    );
    expect(resolveChatCompletionsUrl("https://example.com/v1/chat/completions")).toBe(
      "https://example.com/v1/chat/completions",
    );
  });

  it("parses JSON content from a compatible chat completion response", () => {
    const result = parseAiResponse(
      '```json\n{"summary":"画像偏项目制推进","bullets":["先冲作品导向社团","注意高峰期时间安排"]}\n```',
      request,
      readySettings.model,
    );

    expect(result.summary).toBe("画像偏项目制推进");
    expect(result.bullets).toEqual(["先冲作品导向社团", "注意高峰期时间安排"]);
    expect(result.kind).toBe("persona");
  });

  it("calls browser ai client and returns structured analysis", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content:
                '{"summary":"你的推荐集中在高反馈、高作品感社团。","bullets":["机器人创新社适合作为主申请","注意周内晚间投入","报名时强调作品导向"]}',
            },
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await browserAiClient.analyze(request, readySettings);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.summary).toContain("高反馈");
    expect(result.bullets[0]).toContain("机器人创新社");
  });
});
