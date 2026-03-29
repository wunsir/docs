export type ClubCategory =
  | "技术类"
  | "媒体传播类"
  | "辩论表达类"
  | "公益类"
  | "体育类"
  | "学生组织类"
  | "文艺类"
  | "创业实践类";

export type InterestTag =
  | "技术创作"
  | "表达传播"
  | "组织协调"
  | "志愿服务"
  | "体育训练"
  | "商业实践"
  | "视觉内容"
  | "公共表达";

export type GrowthGoal =
  | "积累作品"
  | "提升表达"
  | "结识同伴"
  | "比赛经历"
  | "提升领导力"
  | "服务他人"
  | "保持运动习惯";

export type VibeTag =
  | "协作驱动"
  | "反馈明确"
  | "目标感强"
  | "温和支持"
  | "高能输出"
  | "节奏稳定"
  | "表达开放"
  | "自主探索";

export type TimeSlot =
  | "weekday-morning"
  | "weekday-afternoon"
  | "weekday-evening"
  | "weekend-morning"
  | "weekend-daytime"
  | "weekend-evening";

export type SkillLevel = "beginner" | "starter" | "intermediate" | "advanced";
export type MatchLevel = "high" | "medium" | "explore";
export type SortMode = "best-fit" | "growth" | "time-save";

export type QuestionnaireStepId =
  | "interests"
  | "skillLevel"
  | "weeklyHours"
  | "goals"
  | "personality"
  | "timePreference"
  | "freeText";

export type QuestionnaireOption = {
  id: string;
  label: string;
  hint: string;
};

export type QuestionnaireStep = {
  id: QuestionnaireStepId;
  title: string;
  description: string;
  features: string[];
  inputType: "single" | "multiple" | "text";
  options?: QuestionnaireOption[];
};

export type QuestionnaireResponse = {
  interests: InterestTag[];
  skillLevel: SkillLevel;
  weeklyHours: number;
  goals: GrowthGoal[];
  personality: VibeTag[];
  timePreference: TimeSlot[];
  freeText: string;
};

export type ClubProfile = {
  id: string;
  name: string;
  category: ClubCategory;
  slogan: string;
  description: string;
  tags: InterestTag[];
  skillLevel: SkillLevel;
  weeklyHoursRange: [number, number];
  activitySlots: TimeSlot[];
  growthGoals: GrowthGoal[];
  vibe: {
    label: string;
    summary: string;
    traits: VibeTag[];
  };
  status: "recruiting" | "selective";
  benefits: string[];
  risks: string[];
  typicalActivities: string[];
  suitableFor: string[];
  memberProfile: string[];
  applicationTip: string;
  activityStyle: string[];
  outputHighlights: string[];
  growthOutcomes: string[];
};

export type ClubPreview = {
  id: string;
  name: string;
  category: ClubCategory;
  slogan: string;
  tags: InterestTag[];
  commitment: string;
  vibe: string;
};

export type FitDimension = {
  id: "interest" | "time" | "growth" | "vibe" | "skill";
  label: string;
  score: number;
  weight: number;
  summary: string;
};

export type TimeFitDiagnosis = {
  score: number;
  label: string;
  conflictLevel: "none" | "light" | "heavy";
  matchedSlots: TimeSlot[];
  missedSlots: TimeSlot[];
  weeklyHoursDelta: number;
  summary: string;
};

export type MatchResult = {
  club: ClubProfile;
  score: number;
  matchLevel: MatchLevel;
  reasons: string[];
  warnings: string[];
  growthHighlights: string[];
  timeFit: TimeFitDiagnosis;
  fitDimensions: FitDimension[];
};

export type PersonaSnapshot = {
  title: string;
  summary: string;
  tags: string[];
  signals: Array<{ label: string; value: number }>;
  idealClubTraits: string[];
  caution: string;
};

export type MatchingBundle = {
  questionnaire: QuestionnaireResponse;
  persona: PersonaSnapshot;
  matches: MatchResult[];
  topMatches: MatchResult[];
  sortMode: SortMode;
};

export type PendingApplication = {
  id: string;
  clubId: string;
  clubName: string;
  submittedAt: string;
  matchScore: number;
  summary: string;
  status: "draft" | "submitted";
};

export type RecruiterCandidate = {
  id: string;
  name: string;
  score: number;
  tags: string[];
  availability: string;
  priority: "immediate" | "follow-up";
};
