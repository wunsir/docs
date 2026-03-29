import { demoMatchingBundle } from "../matching/matcher";
import { formatTimeSlots } from "../matching/labels";
import type { MatchLevel, MatchResult, MatchingBundle, TimeSlot } from "../matching/types";

export const APPLICATIONS_STORAGE_KEY = "club-match-platform.applications";

export type ApplicationStatus = "submitted";
export type RecruiterPriority = "immediate" | "follow-up" | "observe";

export type ApplicationRecord = {
  id: string;
  clubId: string;
  clubName: string;
  submittedAt: string;
  matchScore: number;
  matchLevel: MatchLevel;
  summary: string;
  status: ApplicationStatus;
  applicantId: string;
  applicantName: string;
  applicantPersonaTitle: string;
  applicantTags: string[];
  applicantGoals: string[];
  availabilitySlots: TimeSlot[];
  fitTags: string[];
  reasonHighlights: string[];
  warningHighlights: string[];
  timeFitLabel: string;
  timeConflictLevel: MatchResult["timeFit"]["conflictLevel"];
};

export type RecruiterCandidateCard = {
  id: string;
  applicationId: string;
  clubId: string;
  clubName: string;
  name: string;
  personaTitle: string;
  score: number;
  tags: string[];
  availability: string;
  priority: RecruiterPriority;
  priorityLabel: string;
  summary: string;
  reasonHighlights: string[];
  warningHighlights: string[];
  submittedAt: string;
  status: ApplicationStatus;
};

const DEFAULT_APPLICANT = {
  id: "local-student",
  name: "当前新生",
};

const fitTagLabels: Record<MatchResult["fitDimensions"][number]["id"], string> = {
  interest: "兴趣高度重合",
  time: "时间安排可承接",
  growth: "成长目标一致",
  vibe: "社团氛围契合",
  skill: "技能基础可上手",
};

function unique<T>(items: T[]) {
  return Array.from(new Set(items));
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function buildFitTags(match: MatchResult) {
  const strongSignals = match.fitDimensions
    .filter((dimension) => dimension.score >= 80)
    .sort((left, right) => right.score - left.score)
    .map((dimension) => fitTagLabels[dimension.id]);

  return unique(strongSignals).slice(0, 3);
}

export function sortApplications(applications: ApplicationRecord[]) {
  return [...applications].sort((left, right) => {
    const submittedDifference =
      new Date(right.submittedAt).valueOf() - new Date(left.submittedAt).valueOf();

    if (submittedDifference !== 0) {
      return submittedDifference;
    }

    if (right.matchScore !== left.matchScore) {
      return right.matchScore - left.matchScore;
    }

    return left.clubId.localeCompare(right.clubId);
  });
}

export function formatApplicationTimestamp(submittedAt: string) {
  const date = new Date(submittedAt);
  if (Number.isNaN(date.valueOf())) {
    return submittedAt;
  }

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function buildApplicationRecord(
  match: MatchResult,
  bundle: MatchingBundle = demoMatchingBundle,
  now: Date = new Date(),
): ApplicationRecord {
  return {
    id: `app-${match.club.id}`,
    clubId: match.club.id,
    clubName: match.club.name,
    submittedAt: now.toISOString(),
    matchScore: match.score,
    matchLevel: match.matchLevel,
    summary:
      match.reasons[0] ??
      `${bundle.persona.title} 与 ${match.club.name} 的规则匹配信号比较稳定，适合继续沟通。`,
    status: "submitted",
    applicantId: DEFAULT_APPLICANT.id,
    applicantName: DEFAULT_APPLICANT.name,
    applicantPersonaTitle: bundle.persona.title,
    applicantTags: bundle.persona.tags.slice(0, 4),
    applicantGoals: bundle.questionnaire.goals,
    availabilitySlots: bundle.questionnaire.timePreference,
    fitTags: buildFitTags(match),
    reasonHighlights: match.reasons.slice(0, 3),
    warningHighlights: match.warnings.slice(0, 2),
    timeFitLabel: match.timeFit.label,
    timeConflictLevel: match.timeFit.conflictLevel,
  };
}

export function readApplications() {
  if (typeof window === "undefined") {
    return [] as ApplicationRecord[];
  }

  const raw = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
  if (!raw) {
    return [] as ApplicationRecord[];
  }

  try {
    const parsed = JSON.parse(raw) as ApplicationRecord[];
    return Array.isArray(parsed) ? sortApplications(parsed) : [];
  } catch {
    return [] as ApplicationRecord[];
  }
}

export function writeApplications(applications: ApplicationRecord[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    APPLICATIONS_STORAGE_KEY,
    JSON.stringify(sortApplications(applications)),
  );
}

export function getApplicationByClubId(applications: ApplicationRecord[], clubId: string) {
  return applications.find((application) => application.clubId === clubId);
}

export function hasAppliedToClub(applications: ApplicationRecord[], clubId: string) {
  return applications.some((application) => application.clubId === clubId);
}

export function getRecruiterPriorityMeta(application: ApplicationRecord): {
  priority: RecruiterPriority;
  label: string;
} {
  if (application.matchScore >= 90 && application.timeConflictLevel !== "heavy") {
    return {
      priority: "immediate",
      label: "立即联系",
    };
  }

  if (application.matchScore >= 80) {
    return {
      priority: "follow-up",
      label: "本周跟进",
    };
  }

  return {
    priority: "observe",
    label: "继续观察",
  };
}

export function buildRecruiterCandidate(application: ApplicationRecord): RecruiterCandidateCard {
  const priority = getRecruiterPriorityMeta(application);

  return {
    id: `candidate-${application.id}`,
    applicationId: application.id,
    clubId: application.clubId,
    clubName: application.clubName,
    name: application.applicantName,
    personaTitle: application.applicantPersonaTitle,
    score: application.matchScore,
    tags: unique([...application.fitTags, ...application.applicantTags]).slice(0, 6),
    availability: formatTimeSlots(application.availabilitySlots),
    priority: priority.priority,
    priorityLabel: priority.label,
    summary: application.summary,
    reasonHighlights: application.reasonHighlights,
    warningHighlights: application.warningHighlights,
    submittedAt: formatApplicationTimestamp(application.submittedAt),
    status: application.status,
  };
}

export function buildRecruiterCandidates(applications: ApplicationRecord[]) {
  const priorityRank: Record<RecruiterPriority, number> = {
    immediate: 0,
    "follow-up": 1,
    observe: 2,
  };

  return applications
    .map(buildRecruiterCandidate)
    .sort((left, right) => {
      const priorityDifference = priorityRank[left.priority] - priorityRank[right.priority];
      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return right.submittedAt.localeCompare(left.submittedAt);
    });
}
