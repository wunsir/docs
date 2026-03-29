import { demoQuestionnaireResponse } from "../../data/questionnaire";
import type { PersonaSnapshot, QuestionnaireResponse, SkillLevel } from "./types";

const skillSignalMap: Record<SkillLevel, number> = {
  beginner: 35,
  starter: 55,
  intermediate: 75,
  advanced: 90,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function buildPersonaTags(questionnaire: QuestionnaireResponse) {
  const tags: string[] = [];

  if (questionnaire.goals.includes("积累作品")) {
    tags.push("作品驱动");
  }

  if (questionnaire.personality.includes("协作驱动")) {
    tags.push("协作投入");
  }

  if (questionnaire.goals.length >= 3) {
    tags.push("成长导向");
  }

  if (questionnaire.weeklyHours >= 6 || questionnaire.freeText.includes("冲刺")) {
    tags.push("可接受冲刺");
  }

  if (tags.length === 0) {
    tags.push("探索中");
  }

  return tags.slice(0, 4);
}

function buildPersonaTitle(questionnaire: QuestionnaireResponse) {
  if (
    questionnaire.goals.includes("积累作品") &&
    questionnaire.personality.includes("协作驱动")
  ) {
    return "作品导向的协作创造者";
  }

  if (questionnaire.goals.includes("提升表达")) {
    return "表达驱动的行动者";
  }

  return "稳步成长的探索者";
}

function joinLabels(values: string[]) {
  if (values.length === 0) {
    return "";
  }

  if (values.length === 1) {
    return values[0];
  }

  return `${values.slice(0, -1).join("、")}和${values.at(-1)}`;
}

function buildPersonaSummary(questionnaire: QuestionnaireResponse) {
  const focusGoals = questionnaire.goals.slice(0, 2);
  const focusInterests = questionnaire.interests.slice(0, 2);
  const focusTraits = questionnaire.personality.slice(0, 2);
  const timeTone =
    questionnaire.weeklyHours >= 6
      ? "你也愿意为高势能项目留出冲刺空间。"
      : "你更适合节奏清晰、能长期坚持的参与方式。";

  return `你更看重${joinLabels(focusGoals) || "持续成长"}，希望把${joinLabels(
    focusInterests,
  ) || "兴趣"}转成看得见的成果，并偏好${joinLabels(focusTraits) || "反馈清晰"}的团队反馈。${timeTone}`;
}

function buildIdealClubTraits(questionnaire: QuestionnaireResponse) {
  const traits: string[] = [];

  if (questionnaire.goals.includes("积累作品")) {
    traits.push("有作品输出");
  }

  if (questionnaire.goals.includes("提升表达")) {
    traits.push("公开表达机会多");
  }

  if (questionnaire.personality.includes("反馈明确")) {
    traits.push("反馈明确");
  }

  if (questionnaire.personality.includes("协作驱动")) {
    traits.push("协作密度适中");
  }

  if (questionnaire.weeklyHours >= 6) {
    traits.push("可承接阶段性冲刺");
  } else {
    traits.push("节奏稳定");
  }

  return traits.slice(0, 4);
}

function buildCaution(questionnaire: QuestionnaireResponse) {
  if (questionnaire.weeklyHours <= 4) {
    return "如果一个社团长期超过你的时间预算，再高兴趣也可能被现实节奏拖垮。";
  }

  if (!questionnaire.personality.includes("反馈明确")) {
    return "如果一个社团反馈模糊、协作松散，你会很难判断自己是否真的在进步。";
  }

  return "如果一个社团长期低反馈、低产出，你会更容易失去持续投入感。";
}

export function buildPersonaSnapshot(questionnaire: QuestionnaireResponse): PersonaSnapshot {
  return {
    title: buildPersonaTitle(questionnaire),
    summary: buildPersonaSummary(questionnaire),
    tags: buildPersonaTags(questionnaire),
    signals: [
      {
        label: "兴趣驱动",
        value: clamp(60 + questionnaire.interests.length * 10, 0, 100),
      },
      {
        label: "成长动机",
        value: clamp(60 + questionnaire.goals.length * 10, 0, 100),
      },
      {
        label: "时间承载",
        value: clamp(42 + questionnaire.weeklyHours * 6, 0, 100),
      },
      {
        label: "氛围偏好",
        value: clamp(55 + questionnaire.personality.length * 11, 0, 100),
      },
      {
        label: "技能起点",
        value: skillSignalMap[questionnaire.skillLevel],
      },
    ],
    idealClubTraits: buildIdealClubTraits(questionnaire),
    caution: buildCaution(questionnaire),
  };
}

export const demoPersona = buildPersonaSnapshot(demoQuestionnaireResponse);
