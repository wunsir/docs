import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import {
  DEMO_SESSION_STORAGE_KEY,
  canManageClub,
  demoProfiles,
  getDemoProfile,
  hasClubAdminAccess,
  readDemoSession,
  sanitizeDemoSession,
  writeDemoSession,
  type DemoProfileId,
  type DemoSession,
  type DemoView,
} from "./demoSession";

type DemoSessionContextValue = {
  session: DemoSession;
  profile: ReturnType<typeof getDemoProfile>;
  profiles: typeof demoProfiles;
  activeView: DemoView;
  hasClubAdminAccess: boolean;
  managedClubIds: string[];
  switchProfile: (profileId: DemoProfileId) => void;
  setActiveView: (view: DemoView) => void;
  canManageClub: (clubId: string) => boolean;
};

const DemoSessionContext = createContext<DemoSessionContextValue | null>(null);

export function DemoSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<DemoSession>(() => readDemoSession());
  const profile = getDemoProfile(session.profileId);
  const clubAdminAccess = hasClubAdminAccess(profile);

  useEffect(() => {
    writeDemoSession(session);
  }, [session]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    function handleStorage(event: StorageEvent) {
      if (event.key && event.key !== DEMO_SESSION_STORAGE_KEY) {
        return;
      }

      setSession(readDemoSession());
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function switchProfile(profileId: DemoProfileId) {
    setSession((current) =>
      sanitizeDemoSession({
        ...current,
        profileId,
      }),
    );
  }

  function setActiveView(view: DemoView) {
    setSession((current) =>
      sanitizeDemoSession({
        ...current,
        activeView: view,
      }),
    );
  }

  return (
    <DemoSessionContext.Provider
      value={{
        session,
        profile,
        profiles: demoProfiles,
        activeView: session.activeView,
        hasClubAdminAccess: clubAdminAccess,
        managedClubIds: profile.adminClubIds,
        switchProfile,
        setActiveView,
        canManageClub: (clubId: string) => canManageClub(profile, clubId),
      }}
    >
      {children}
    </DemoSessionContext.Provider>
  );
}

export function useDemoSession() {
  const context = useContext(DemoSessionContext);

  if (!context) {
    throw new Error("useDemoSession must be used within DemoSessionProvider.");
  }

  return context;
}
