import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { useMatching } from "../matching/matchingContext";
import type { MatchResult } from "../matching/types";
import {
  APPLICATIONS_STORAGE_KEY,
  buildApplicationRecord,
  getApplicationByClubId,
  hasAppliedToClub,
  readApplications,
  sortApplications,
  writeApplications,
  type ApplicationRecord,
} from "./storage";

type ApplicationsContextValue = {
  applications: ApplicationRecord[];
  applyToMatch: (match: MatchResult) => ApplicationRecord;
  getApplication: (clubId: string) => ApplicationRecord | undefined;
  hasApplied: (clubId: string) => boolean;
};

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null);

export function ApplicationsProvider({ children }: PropsWithChildren) {
  const { bundle } = useMatching();
  const [applications, setApplications] = useState<ApplicationRecord[]>(() => readApplications());

  useEffect(() => {
    writeApplications(applications);
  }, [applications]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    function handleStorage(event: StorageEvent) {
      if (event.key && event.key !== APPLICATIONS_STORAGE_KEY) {
        return;
      }

      setApplications(readApplications());
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function applyToMatch(match: MatchResult) {
    const existing = getApplicationByClubId(applications, match.club.id);
    if (existing) {
      return existing;
    }

    const record = buildApplicationRecord(match, bundle);
    setApplications((current) => sortApplications([record, ...current]));
    return record;
  }

  function getApplication(clubId: string) {
    return getApplicationByClubId(applications, clubId);
  }

  function hasApplied(clubId: string) {
    return hasAppliedToClub(applications, clubId);
  }

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        applyToMatch,
        getApplication,
        hasApplied,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationsContext);

  if (!context) {
    throw new Error("useApplications must be used within ApplicationsProvider.");
  }

  return context;
}
