import { describe, expect, test } from "vitest";
import { buildPersonaSnapshot } from "./profiler";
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

describe("buildPersonaSnapshot", () => {
  test("builds a stable persona contract from questionnaire answers", () => {
    const persona = buildPersonaSnapshot(demoResponse);

    expect(persona.title).toBe("作品导向的协作创造者");
    expect(persona.tags).toEqual(["作品驱动", "协作投入", "成长导向", "可接受冲刺"]);
    expect(persona.summary).toContain("看得见的成果");
    expect(persona.summary).toContain("反馈明确");
    expect(persona.signals).toEqual([
      { label: "兴趣驱动", value: 90 },
      { label: "成长动机", value: 90 },
      { label: "时间承载", value: 78 },
      { label: "氛围偏好", value: 88 },
      { label: "技能起点", value: 55 },
    ]);
  });
});
