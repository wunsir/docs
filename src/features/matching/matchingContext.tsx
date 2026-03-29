import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { demoQuestionnaireResponse } from "../../data/questionnaire";
import { buildMatchingBundle } from "./matcher";
import type { MatchingBundle, QuestionnaireResponse, SkillLevel, SortMode } from "./types";

const MATCHING_SESSION_STORAGE_KEY = "club-match-platform.matching-session";

type MatchingSession = {
  questionnaire: QuestionnaireResponse;
  sortMode: SortMode;
};

type MatchingContextValue = {
  questionnaire: QuestionnaireResponse;
  sortMode: SortMode;
  bundle: MatchingBundle;
  updateQuestionnaire: (patch: Partial<QuestionnaireResponse>) => void;
  setSortMode: (mode: SortMode) => void;
  resetMatchingSession: () => void;
};

const defaultSession: MatchingSession = {
  questionnaire: demoQuestionnaireResponse,
  sortMode: "best-fit",
};

const skillLevels = new Set<SkillLevel>(["beginner", "starter", "intermediate", "advanced"]);
const sortModes = new Set<SortMode>(["best-fit", "growth", "time-save"]);

const MatchingContext = createContext<MatchingContextValue | null>(null);

function getStringArray(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) {
    return fallback;
  }

  return value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );
}

function sanitizeQuestionnaire(
  questionnaire: Partial<QuestionnaireResponse> | undefined,
): QuestionnaireResponse {
  return {
    interests: getStringArray(questionnaire?.interests, demoQuestionnaireResponse.interests) as QuestionnaireResponse["interests"],
    skillLevel:
      typeof questionnaire?.skillLevel === "string" && skillLevels.has(questionnaire.skillLevel as SkillLevel)
        ? (questionnaire.skillLevel as SkillLevel)
        : demoQuestionnaireResponse.skillLevel,
    weeklyHours:
      typeof questionnaire?.weeklyHours === "number" && Number.isFinite(questionnaire.weeklyHours)
        ? questionnaire.weeklyHours
        : demoQuestionnaireResponse.weeklyHours,
    goals: getStringArray(questionnaire?.goals, demoQuestionnaireResponse.goals) as QuestionnaireResponse["goals"],
    personality: getStringArray(
      questionnaire?.personality,
      demoQuestionnaireResponse.personality,
    ) as QuestionnaireResponse["personality"],
    timePreference: getStringArray(
      questionnaire?.timePreference,
      demoQuestionnaireResponse.timePreference,
    ) as QuestionnaireResponse["timePreference"],
    freeText:
      typeof questionnaire?.freeText === "string"
        ? questionnaire.freeText
        : demoQuestionnaireResponse.freeText,
  };
}

function sanitizeSession(value: unknown): MatchingSession {
  if (!value || typeof value !== "object") {
    return defaultSession;
  }

  const parsed = value as Partial<MatchingSession>;

  return {
    questionnaire: sanitizeQuestionnaire(parsed.questionnaire),
    sortMode:
      typeof parsed.sortMode === "string" && sortModes.has(parsed.sortMode as SortMode)
        ? (parsed.sortMode as SortMode)
        : defaultSession.sortMode,
  };
}

function readMatchingSession() {
  if (typeof window === "undefined") {
    return defaultSession;
  }

  const raw = window.localStorage.getItem(MATCHING_SESSION_STORAGE_KEY);
  if (!raw) {
    return defaultSession;
  }

  try {
    return sanitizeSession(JSON.parse(raw));
  } catch {
    return defaultSession;
  }
}

function writeMatchingSession(session: MatchingSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(MATCHING_SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function MatchingProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<MatchingSession>(() => readMatchingSession());
  const bundle = buildMatchingBundle({
    questionnaire: session.questionnaire,
    sortMode: session.sortMode,
  });

  useEffect(() => {
    writeMatchingSession(session);
  }, [session]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    function handleStorage(event: StorageEvent) {
      if (event.key && event.key !== MATCHING_SESSION_STORAGE_KEY) {
        return;
      }

      setSession(readMatchingSession());
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function updateQuestionnaire(patch: Partial<QuestionnaireResponse>) {
    setSession((current) => ({
      ...current,
      questionnaire: sanitizeQuestionnaire({
        ...current.questionnaire,
        ...patch,
      }),
    }));
  }

  function setSortMode(mode: SortMode) {
    setSession((current) => ({
      ...current,
      sortMode: mode,
    }));
  }

  function resetMatchingSession() {
    setSession(defaultSession);
  }

  return (
    <MatchingContext.Provider
      value={{
        questionnaire: session.questionnaire,
        sortMode: session.sortMode,
        bundle,
        updateQuestionnaire,
        setSortMode,
        resetMatchingSession,
      }}
    >
      {children}
    </MatchingContext.Provider>
  );
}

export function useMatching() {
  const context = useContext(MatchingContext);

  if (!context) {
    throw new Error("useMatching must be used within MatchingProvider.");
  }

  return context;
}
