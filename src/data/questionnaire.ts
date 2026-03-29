import type { QuestionnaireResponse, QuestionnaireStep } from "../features/matching/types";

export const questionnaireBlueprint: QuestionnaireStep[] = [
  {
    id: "interests",
    title: "兴趣标签",
    description: "先锁定你愿意持续投入的方向，规则引擎会用它作为 40% 的主权重。",
    features: ["技术创作", "表达传播", "组织协调", "志愿服务"],
    inputType: "multiple",
    options: [
      { id: "tech", label: "技术创作", hint: "偏向项目实战、工具使用和作品实现。" },
      { id: "media", label: "表达传播", hint: "偏向内容制作、讲述和对外表达。" },
      { id: "ops", label: "组织协调", hint: "偏向策划、推进和多人配合。" },
      { id: "service", label: "志愿服务", hint: "偏向陪伴、服务和社会连接。" },
    ],
  },
  {
    id: "skillLevel",
    title: "技能基础",
    description: "不是筛掉你，而是避免把完全零基础的人直接推向高门槛社团。",
    features: ["beginner 零基础", "starter 有过尝试", "intermediate 能独立完成基础任务"],
    inputType: "single",
    options: [
      { id: "beginner", label: "beginner", hint: "几乎没做过，主要靠兴趣驱动。" },
      { id: "starter", label: "starter", hint: "做过入门项目，愿意边学边上手。" },
      { id: "intermediate", label: "intermediate", hint: "能独立完成基础任务，需要更真实的场景。" },
    ],
  },
  {
    id: "weeklyHours",
    title: "时间投入",
    description: "时间适配占 20%，会同时看每周小时数和你愿意出现的活动时段。",
    features: ["每周 2-4 小时", "每周 4-6 小时", "每周 6 小时以上"],
    inputType: "single",
    options: [
      { id: "hours-3", label: "2-4 小时", hint: "适合轻投入、以体验为主。" },
      { id: "hours-5", label: "4-6 小时", hint: "适合稳定参与，有连续成长预期。" },
      { id: "hours-7", label: "6 小时以上", hint: "能接受阶段性冲刺和项目高峰。" },
    ],
  },
  {
    id: "goals",
    title: "成长目标",
    description: "这里决定你更想拿到作品、表达能力、人脉，还是比赛或领导力。",
    features: ["积累作品", "提升表达", "结识同伴", "比赛经历"],
    inputType: "multiple",
    options: [
      { id: "portfolio", label: "积累作品", hint: "希望输出能被看见、能沉淀的成果。" },
      { id: "speech", label: "提升表达", hint: "希望提升讲述、答辩或公众表达能力。" },
      { id: "peers", label: "结识同伴", hint: "希望认识可靠搭子并获得协作反馈。" },
      { id: "competition", label: "比赛经历", hint: "希望参加赛事和阶段性挑战。" },
    ],
  },
  {
    id: "personality",
    title: "性格与氛围",
    description: "这部分匹配社团的反馈节奏、团队氛围和行动风格。",
    features: ["协作驱动", "反馈明确", "目标感强", "温和支持"],
    inputType: "multiple",
    options: [
      { id: "collab", label: "协作驱动", hint: "偏爱多人一起推进，而不是单打独斗。" },
      { id: "feedback", label: "反馈明确", hint: "更适应直接、及时的反馈方式。" },
      { id: "goal", label: "目标感强", hint: "喜欢有明确截止点和交付结果。" },
      { id: "support", label: "温和支持", hint: "更习惯鼓励式、循序渐进的环境。" },
    ],
  },
  {
    id: "timePreference",
    title: "活动时段偏好",
    description: "这一层会和社团常规活动时段直接做重叠比对。",
    features: ["工作日晚间", "周末白天", "周末晚间"],
    inputType: "multiple",
    options: [
      { id: "weekday-evening", label: "工作日晚间", hint: "适合课后例会、训练和项目推进。" },
      { id: "weekend-daytime", label: "周末白天", hint: "适合长时段活动、采风和路演。" },
      { id: "weekend-evening", label: "周末晚间", hint: "适合彩排、值班和内容收尾。" },
    ],
  },
  {
    id: "freeText",
    title: "自由补充",
    description: "当前阶段不让 AI 决定排序，但会保留文本承载结构，方便后续增强解释。",
    features: ["希望做出能被看见的作品", "接受阶段性冲刺", "担心时间冲突"],
    inputType: "text",
  },
];

export const demoQuestionnaireResponse: QuestionnaireResponse = {
  interests: ["技术创作", "表达传播", "组织协调"],
  skillLevel: "starter",
  weeklyHours: 6,
  goals: ["积累作品", "提升表达", "结识同伴"],
  personality: ["协作驱动", "反馈明确", "目标感强"],
  timePreference: ["weekday-evening", "weekend-daytime"],
  freeText: "希望做出能被看见的作品，接受阶段性冲刺。",
};
