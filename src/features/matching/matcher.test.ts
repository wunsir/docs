import { describe, expect, test } from "vitest";
import { clubCatalog } from "../../data/clubs";
import { buildMatchResults, getTopMatches } from "./matcher";
import type { QuestionnaireResponse } from "./types";

const demoResponse: QuestionnaireResponse = {
  interests: ["技术创作", "表达传播", "组织协调"],
  skillLevel: "starter",
  weeklyHours: 6,
  goals: ["积累作品", "提升表达", "结识同伴"],
  personality: ["协作驱动", "反馈明确", "目标感强"],
  timePreference: ["weekday-evening", "weekend-daytime"],
  freeText: "希望做出能被看见的作品，接受阶段性冲刺。",
};

describe("buildMatchResults", () => {
  test("ranks clubs with a deterministic rule-engine order for the fixed demo input", () => {
    const matches = buildMatchResults({
      questionnaire: demoResponse,
      clubs: clubCatalog,
      sortMode: "best-fit",
    });

    expect(matches).toHaveLength(8);
    expect(matches.map((match) => match.club.id).slice(0, 5)).toEqual([
      "robotics-lab",
      "campus-voice",
      "innovation-hub",
      "debate-union",
      "city-volunteer",
    ]);
    expect(matches[0].score).toBe(88);
    expect(matches[0].matchLevel).toBe("high");
    expect(matches[0].reasons).toEqual([
      "兴趣标签命中 3 项核心方向，内容和项目实战都能接得住。",
      "社团的作品产出和你的成长目标一致，容易积累可展示成果。",
      "主要活动安排在工作日晚间和周末白天，与你的空档高度重合。",
    ]);
    expect(matches[0].warnings).toEqual([
      "高峰期会冲到每周 8 小时左右，期中期末前需要提前排课。",
    ]);
    expect(matches[0].timeFit).toMatchObject({
      label: "高适配且轻度拉伸",
      conflictLevel: "light",
      matchedSlots: ["weekday-evening", "weekend-daytime"],
    });
    expect(matches[0].fitDimensions).toEqual([
      {
        id: "interest",
        label: "兴趣标签",
        score: 100,
        weight: 40,
        summary: "命中技术创作、表达传播、组织协调 3 项兴趣。",
      },
      {
        id: "time",
        label: "时间匹配",
        score: 85,
        weight: 20,
        summary: "核心活动时段全命中，但高峰周投入会略高于你的常规预算。",
      },
      {
        id: "growth",
        label: "成长目标",
        score: 100,
        weight: 15,
        summary: "作品沉淀、表达升级和团队协作都能直接兑现。",
      },
      {
        id: "vibe",
        label: "性格氛围",
        score: 67,
        weight: 15,
        summary: "目标感和反馈速度契合，但节奏会比你日常偏快。",
      },
      {
        id: "skill",
        label: "技能基础",
        score: 55,
        weight: 10,
        summary: "接受 starter 起点，但需要尽快补齐基础工具链。",
      },
    ]);
  });

  test("flags heavy time conflicts and exposes a UI-friendly diagnosis object", () => {
    const matches = buildMatchResults({
      questionnaire: demoResponse,
      clubs: clubCatalog,
      sortMode: "best-fit",
    });

    const runnerMatch = matches.find((match) => match.club.id === "urban-runner");

    expect(runnerMatch).toBeDefined();
    expect(runnerMatch?.timeFit).toMatchObject({
      label: "高适配但重度冲突",
      conflictLevel: "heavy",
      matchedSlots: [],
      missedSlots: ["weekday-morning", "weekend-morning"],
    });
    expect(runnerMatch?.warnings).toContain("训练主要在清晨，和你的常用空档几乎不重合。");
  });
});

describe("getTopMatches", () => {
  test("returns exactly the top five matches with the stable result contract", () => {
    const topMatches = getTopMatches({
      questionnaire: demoResponse,
      clubs: clubCatalog,
      sortMode: "best-fit",
      limit: 5,
    });

    expect(topMatches).toHaveLength(5);
    expect(topMatches.every((match) => "score" in match && "fitDimensions" in match)).toBe(true);
    expect(topMatches.at(-1)?.club.id).toBe("city-volunteer");
  });
});
