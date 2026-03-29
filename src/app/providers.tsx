import type { PropsWithChildren } from "react";
import { ApplicationsProvider } from "../features/applications/applicationsContext";
import { MatchingProvider } from "../features/matching/matchingContext";
import { AiSettingsProvider } from "../features/settings/aiSettingsContext";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <AiSettingsProvider>
      <MatchingProvider>
        <ApplicationsProvider>{children}</ApplicationsProvider>
      </MatchingProvider>
    </AiSettingsProvider>
  );
}
