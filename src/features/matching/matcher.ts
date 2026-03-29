import { clubCatalog } from "../../data/clubs";
import { demoQuestionnaireResponse } from "../../data/questionnaire";
import { buildPersonaSnapshot } from "./profiler";
import type {
  ClubProfile,
  FitDimension,
  MatchLevel,
  MatchResult,
  MatchingBundle,
  QuestionnaireResponse,
  SkillLevel,
  SortMode,
  TimeFitDiagnosis,
  TimeSlot,
} from "./types";

type MatchBuildOptions = {
  questionnaire?: QuestionnaireResponse;
  clubs?: ClubProfile[];
  sortMode?: SortMode;
};

type TopMatchOptions = MatchBuildOptions & {
  limit?: number;
};

type WeightMap = Record<FitDimension["id"], number>;

type OverlapResult<T> = {
  matched: T[];
  score: number;
};

const scoreWeights: Record<SortMode, WeightMap> = {
  "best-fit": {
    interest: 40,
    time: 20,
    growth: 15,
    vibe: 15,
    skill: 10,
  },
  growth: {
    interest: 30,
    time: 15,
    growth: 25,
    vibe: 15,
    skill: 15,
  },
  "time-save": {
    interest: 25,
    time: 40,
    growth: 15,
    vibe: 10,
    skill: 10,
  },
};

const skillRank: Record<SkillLevel, number> = {
  beginner: 0,
  starter: 1,
  intermediate: 2,
  advanced: 3,
};

const slotLabels: Record<TimeSlot, string> = {
  "weekday-morning": "工作日清晨",
  "weekday-afternoon": "工作日下午",
  "weekday-evening": "工作日晚间",
  "weekend-morning": "周末清晨",
  "weekend-daytime": "周末白天",
  "weekend-evening": "周末晚间",
};

function roundScore(value: number) {
  return Math.round(value);
}

function unique<T>(items: T[]) {
  return Array.from(new Set(items));
}

function joinLabels(values: string[]) {
  return values.join("、");
}

function joinWithFinalAnd(values: string[]) {
  if (values.length <= 1) {
    return values[0] ?? "";
  }

  if (values.length === 2) {
    return values.join("和");
  }

  return `${values.slice(0, -1).join("、")}和${values.at(-1)}`;
}

function formatSlotPhrase(slots: TimeSlot[]) {
  return slots.map((slot) => slotLabels[slot]).join("和");
}

function calculateOverlap<T extends string>(userValues: T[], clubValues: T[]): OverlapResult<T> {
  const matched = clubValues.filter((value) => userValues.includes(value));
  const denominator = Math.max(userValues.length, clubValues.length) || 1;

  return {
    matched,
    score: roundScore((matched.length / denominator) * 100),
  };
}

function calculateSkillScore(userLevel: SkillLevel, clubLevel: SkillLevel) {
  const diff = skillRank[userLevel] - skillRank[clubLevel];

  if (diff >= 2) {
    return 100;
  }

  if (diff === 1) {
    return 92;
  }

  if (diff === 0) {
    return 82;
  }

  if (diff === -1) {
    return 55;
  }

  return 28;
}

function calculateHoursScore(weeklyHours: number, [minHours, maxHours]: [number, number]) {
  if (weeklyHours >= maxHours) {
    return 100;
  }

  if (weeklyHours >= minHours) {
    if (minHours === maxHours) {
      return 100;
    }

    return roundScore(50 + ((weeklyHours - minHours) / (maxHours - minHours)) * 50);
  }

  const shortage = minHours - weeklyHours;

  if (shortage === 1) {
    return 35;
  }

  if (shortage === 2) {
    return 20;
  }

  return 0;
}

function diagnoseTimeFit(
  questionnaire: QuestionnaireResponse,
  club: ClubProfile,
): TimeFitDiagnosis {
  const matchedSlots = club.activitySlots.filter((slot) =>
    questionnaire.timePreference.includes(slot),
  );
  const missedSlots = club.activitySlots.filter((slot) => !matchedSlots.includes(slot));
  const slotScore = roundScore((matchedSlots.length / club.activitySlots.length) * 100);
  const hoursScore = calculateHoursScore(questionnaire.weeklyHours, club.weeklyHoursRange);
  const score = roundScore(slotScore * 0.7 + hoursScore * 0.3);

  let conflictLevel: TimeFitDiagnosis["conflictLevel"] = "none";
  if (slotScore === 0 || hoursScore < 40) {
    conflictLevel = "heavy";
  } else if (score < 92) {
    conflictLevel = "light";
  }

  let summary = "活动时段和投入要求都与你的日常节奏比较一致。";
  if (slotScore === 100 && hoursScore < 100) {
    summary = "核心活动时段全命中，但高峰周投入会略高于你的常规预算。";
  } else if (slotScore === 0) {
    summary = "主要活动时段和你的空档几乎不重合，需要明显挪时间。";
  } else if (conflictLevel === "light") {
    summary = "部分活动时段能对上，但遇到高峰周时仍需要额外协调。";
  }

  return {
    score,
    label:
      conflictLevel === "none"
        ? "高适配且无冲突"
        : conflictLevel === "light"
          ? "高适配且轻度拉伸"
          : "高适配但重度冲突",
    conflictLevel,
    matchedSlots,
    missedSlots,
    weeklyHoursDelta: club.weeklyHoursRange[1] - questionnaire.weeklyHours,
    summary,
  };
}

function buildInterestSummary(matched: string[]) {
  if (matched.length === 0) {
    return "当前兴趣重合较少，更适合作为探索型备选。";
  }

  return `命中${joinLabels(matched)} ${matched.length} 项兴趣。`;
}

function buildGrowthSummary(club: ClubProfile, matchedGoals: string[]) {
  if (matchedGoals.length >= 2) {
    return `${joinWithFinalAnd(club.growthOutcomes.slice(0, 3))}都能直接兑现。`;
  }

  if (matchedGoals.length === 1) {
    return `至少能稳稳接住你当前最在意的「${matchedGoals[0]}」目标。`;
  }

  return "成长回报偏间接，更适合作为体验型选择。";
}

function buildVibeSummary(club: ClubProfile, matchedTraits: string[]) {
  if (
    matchedTraits.includes("目标感强") &&
    matchedTraits.includes("反馈明确") &&
    club.vibe.traits.includes("高能输出")
  ) {
    return "目标感和反馈速度契合，但节奏会比你日常偏快。";
  }

  if (matchedTraits.length >= 2) {
    return `你偏好的${joinLabels(matchedTraits)}在这个社团里都能拿到正反馈。`;
  }

  if (matchedTraits.length === 1) {
    return `至少有一条核心氛围与你一致：${matchedTraits[0]}。`;
  }

  return "氛围偏好重合较少，建议先参加开放活动确认感觉。";
}

function buildSkillSummary(questionnaire: QuestionnaireResponse, club: ClubProfile) {
  const diff = skillRank[questionnaire.skillLevel] - skillRank[club.skillLevel];

  if (diff >= 0) {
    return "当前技能基础能直接跟上社团的入门节奏。";
  }

  if (diff === -1) {
    return `接受 ${questionnaire.skillLevel} 起点，但需要尽快补齐基础工具链。`;
  }

  return "门槛会明显高于你当前起点，适合先旁听或补基础后再冲。";
}

function buildFitDimensions(
  questionnaire: QuestionnaireResponse,
  club: ClubProfile,
  timeFit: TimeFitDiagnosis,
  weights: WeightMap,
) {
  const interestOverlap = calculateOverlap(questionnaire.interests, club.tags);
  const growthOverlap = calculateOverlap(questionnaire.goals, club.growthGoals);
  const vibeOverlap = calculateOverlap(questionnaire.personality, club.vibe.traits);
  const skillScore = calculateSkillScore(questionnaire.skillLevel, club.skillLevel);

  return [
    {
      id: "interest",
      label: "兴趣标签",
      score: interestOverlap.score,
      weight: weights.interest,
      summary: buildInterestSummary(interestOverlap.matched),
    },
    {
      id: "time",
      label: "时间匹配",
      score: timeFit.score,
      weight: weights.time,
      summary: timeFit.summary,
    },
    {
      id: "growth",
      label: "成长目标",
      score: growthOverlap.score,
      weight: weights.growth,
      summary: buildGrowthSummary(club, growthOverlap.matched),
    },
    {
      id: "vibe",
      label: "性格氛围",
      score: vibeOverlap.score,
      weight: weights.vibe,
      summary: buildVibeSummary(club, vibeOverlap.matched),
    },
    {
      id: "skill",
      label: "技能基础",
      score: skillScore,
      weight: weights.skill,
      summary: buildSkillSummary(questionnaire, club),
    },
  ] satisfies FitDimension[];
}

function buildReasons(
  questionnaire: QuestionnaireResponse,
  club: ClubProfile,
  timeFit: TimeFitDiagnosis,
) {
  const interestOverlap = calculateOverlap(questionnaire.interests, club.tags);
  const growthOverlap = calculateOverlap(questionnaire.goals, club.growthGoals);
  const reasons: string[] = [];

  if (interestOverlap.matched.length > 0) {
    reasons.push(
      `兴趣标签命中 ${interestOverlap.matched.length} 项核心方向，${club.activityStyle
        .slice(0, 2)
        .join("和")}都能接得住。`,
    );
  }

  if (growthOverlap.matched.length >= 2) {
    reasons.push(
      `社团的${club.outputHighlights[0]}和你的成长目标一致，容易积累可展示成果。`,
    );
  } else if (growthOverlap.matched.length === 1) {
    reasons.push(`它能直接承接你当前最在意的「${growthOverlap.matched[0]}」目标。`);
  }

  if (timeFit.matchedSlots.length === club.activitySlots.length && timeFit.matchedSlots.length > 0) {
    reasons.push(`主要活动安排在${formatSlotPhrase(timeFit.matchedSlots)}，与你的空档高度重合。`);
  } else if (timeFit.matchedSlots.length > 0) {
    reasons.push(`至少有一部分核心活动时段能对上：${formatSlotPhrase(timeFit.matchedSlots)}。`);
  }

  if (reasons.length < 3 && skillRank[questionnaire.skillLevel] >= skillRank[club.skillLevel]) {
    reasons.push("以你当前的技能起点，进入后能比较快跟上日常任务和项目节奏。");
  }

  if (reasons.length < 3 && club.vibe.traits.some((trait) => questionnaire.personality.includes(trait))) {
    reasons.push(`社团氛围偏${club.vibe.label}，和你想要的反馈方式比较一致。`);
  }

  return reasons.slice(0, 3);
}

function buildWarnings(
  questionnaire: QuestionnaireResponse,
  club: ClubProfile,
  timeFit: TimeFitDiagnosis,
  fitDimensions: FitDimension[],
) {
  const warnings: string[] = [];
  const skillDimension = fitDimensions.find((dimension) => dimension.id === "skill");

  if (timeFit.conflictLevel === "heavy" && timeFit.matchedSlots.length === 0) {
    if (
      club.category === "体育类" &&
      club.activitySlots.every((slot) => slot.includes("morning"))
    ) {
      warnings.push("训练主要在清晨，和你的常用空档几乎不重合。");
    } else {
      warnings.push("主要活动时段和你的空档重合较少，最好提前看排期。");
    }
  }

  if (club.weeklyHoursRange[1] > questionnaire.weeklyHours) {
    warnings.push(
      `高峰期会冲到每周 ${club.weeklyHoursRange[1]} 小时左右，期中期末前需要提前排课。`,
    );
  }

  if (skillDimension && skillDimension.score < 40) {
    warnings.push("当前基础和社团门槛有明显差距，建议先旁听再决定是否正式报名。");
  }

  return unique(warnings).slice(0, 3);
}

function getWeightedScore(dimensions: FitDimension[], weights: WeightMap) {
  return roundScore(
    dimensions.reduce((total, dimension) => total + dimension.score * (weights[dimension.id] / 100), 0),
  );
}

function getMatchLevel(score: number): MatchLevel {
  if (score >= 80) {
    return "high";
  }

  if (score >= 65) {
    return "medium";
  }

  return "explore";
}

function buildSingleMatch(
  questionnaire: QuestionnaireResponse,
  club: ClubProfile,
  sortMode: SortMode,
) {
  const weights = scoreWeights[sortMode];
  const timeFit = diagnoseTimeFit(questionnaire, club);
  const fitDimensions = buildFitDimensions(questionnaire, club, timeFit, weights);
  const score = getWeightedScore(fitDimensions, weights);

  return {
    club,
    score,
    matchLevel: getMatchLevel(score),
    reasons: buildReasons(questionnaire, club, timeFit),
    warnings: buildWarnings(questionnaire, club, timeFit, fitDimensions),
    growthHighlights: club.growthOutcomes.slice(0, 3),
    timeFit,
    fitDimensions,
  } satisfies MatchResult;
}

function sortMatches(left: MatchResult, right: MatchResult) {
  if (right.score !== left.score) {
    return right.score - left.score;
  }

  const dimensionOrder: FitDimension["id"][] = ["interest", "growth", "time", "vibe", "skill"];
  for (const dimensionId of dimensionOrder) {
    const leftDimension = left.fitDimensions.find((dimension) => dimension.id === dimensionId);
    const rightDimension = right.fitDimensions.find((dimension) => dimension.id === dimensionId);
    const difference = (rightDimension?.score ?? 0) - (leftDimension?.score ?? 0);

    if (difference !== 0) {
      return difference;
    }
  }

  return left.club.id.localeCompare(right.club.id);
}

export function buildMatchResults({
  questionnaire = demoQuestionnaireResponse,
  clubs = clubCatalog,
  sortMode = "best-fit",
}: MatchBuildOptions = {}): MatchResult[] {
  return clubs
    .map((club) => buildSingleMatch(questionnaire, club, sortMode))
    .sort(sortMatches);
}

export function getTopMatches({
  questionnaire = demoQuestionnaireResponse,
  clubs = clubCatalog,
  sortMode = "best-fit",
  limit = 5,
}: TopMatchOptions = {}): MatchResult[] {
  return buildMatchResults({ questionnaire, clubs, sortMode }).slice(0, limit);
}

export function buildMatchingBundle({
  questionnaire = demoQuestionnaireResponse,
  clubs = clubCatalog,
  sortMode = "best-fit",
}: MatchBuildOptions = {}): MatchingBundle {
  const matches = buildMatchResults({ questionnaire, clubs, sortMode });

  return {
    questionnaire,
    persona: buildPersonaSnapshot(questionnaire),
    matches,
    topMatches: matches.slice(0, 5),
    sortMode,
  };
}

export const demoMatchingBundle = buildMatchingBundle();
