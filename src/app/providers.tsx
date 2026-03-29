import type { PropsWithChildren } from "react";
import { ApplicationsProvider } from "../features/applications/applicationsContext";
import { MatchingProvider } from "../features/matching/matchingContext";
import { DemoSessionProvider } from "../features/session/demoSessionContext";
import { AiSettingsProvider } from "../features/settings/aiSettingsContext";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <DemoSessionProvider>
      <AiSettingsProvider>
        <MatchingProvider>
          <ApplicationsProvider>{children}</ApplicationsProvider>
        </MatchingProvider>
      </AiSettingsProvider>
    </DemoSessionProvider>
  );
}
