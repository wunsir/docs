import type { MatchingBundle } from "../matching/types";
import type { AiAnalysisRequest } from "./types";

function stringify(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export function buildPersonaAnalysisRequest(bundle: MatchingBundle): AiAnalysisRequest {
  return {
    kind: "persona",
    systemPrompt:
      "你是社团招新平台的 AI 顾问。你只能在现有规则结果上做解释增强，不能改写排序、分数、录取结论或资格判断。请用简洁中文输出 JSON：{\"summary\":\"...\",\"bullets\":[\"...\",\"...\"]}。",
    userPrompt: `请基于以下画像和问卷，给出更像顾问的一段总结和 3-4 条可执行建议。

规则画像：
${stringify(bundle.persona)}

问卷输入：
${stringify(bundle.questionnaire)}

Top 推荐社团：
${stringify(
  bundle.topMatches.map((match) => ({
    clubName: match.club.name,
    score: match.score,
    reasons: match.reasons,
    warnings: match.warnings,
  })),
)}

要求：
1. summary 写成一段 70-120 字的中文洞察。
2. bullets 只写 3-4 条，聚焦优势、风险和行动建议。
3. 不要新增虚构经历，不要改动既有规则排序。
4. 只输出 JSON 对象，不要加解释。`,
  };
}

export function buildMatchesAnalysisRequest(bundle: MatchingBundle): AiAnalysisRequest {
  return {
    kind: "matches",
    systemPrompt:
      "你是社团匹配平台的 AI 推荐顾问。你只能解释规则引擎已经给出的结果，不能改写排序、分数或推荐名单。请用简洁中文输出 JSON：{\"summary\":\"...\",\"bullets\":[\"...\",\"...\"]}。",
    userPrompt: `请基于以下 Top 5 匹配结果，给出一段整体推荐解读和 3-4 条建议。

排序模式：${bundle.sortMode}

Top 5 匹配：
${stringify(
  bundle.topMatches.map((match) => ({
    rankClub: match.club.name,
    category: match.club.category,
    score: match.score,
    matchLevel: match.matchLevel,
    reasons: match.reasons,
    warnings: match.warnings,
    timeFit: match.timeFit,
    growthHighlights: match.growthHighlights,
  })),
)}

问卷输入：
${stringify(bundle.questionnaire)}

要求：
1. summary 写成 80-140 字的中文总览，说明为什么这批社团适合当前用户。
2. bullets 写 3-4 条，包含一条主推荐、一条风险提醒、一条报名策略建议。
3. 不要改变现有排序，不要输出新的分数。
4. 只输出 JSON 对象，不要加解释。`,
  };
}
