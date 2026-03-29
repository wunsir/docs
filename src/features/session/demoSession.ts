export const DEMO_SESSION_STORAGE_KEY = "club-match-platform.demo-session";

export type DemoProfileId = "student-default" | "robotics-admin";
export type DemoView = "student" | "recruiter";

export type DemoProfile = {
  id: DemoProfileId;
  label: string;
  description: string;
  adminClubIds: string[];
};

export type DemoSession = {
  profileId: DemoProfileId;
  activeView: DemoView;
};

export const demoProfiles: DemoProfile[] = [
  {
    id: "student-default",
    label: "默认学生",
    description: "基础身份是学生，可完整体验测评、推荐、报名和申请查看。",
    adminClubIds: [],
  },
  {
    id: "robotics-admin",
    label: "机器人社负责人",
    description: "仍然是学生，只额外拥有机器人创新社的社团管理权限。",
    adminClubIds: ["robotics-lab"],
  },
];

export const defaultDemoSession: DemoSession = {
  profileId: "student-default",
  activeView: "student",
};

export function getDemoProfile(profileId: DemoProfileId | string) {
  return demoProfiles.find((profile) => profile.id === profileId) ?? demoProfiles[0];
}

export function hasClubAdminAccess(profile: Pick<DemoProfile, "adminClubIds">) {
  return profile.adminClubIds.length > 0;
}

export function canManageClub(profile: Pick<DemoProfile, "adminClubIds">, clubId: string) {
  return profile.adminClubIds.includes(clubId);
}

export function sanitizeDemoSession(value: unknown): DemoSession {
  if (!value || typeof value !== "object") {
    return defaultDemoSession;
  }

  const parsed = value as Partial<DemoSession>;
  const profile = getDemoProfile(parsed.profileId ?? defaultDemoSession.profileId);

  return {
    profileId: profile.id,
    activeView:
      parsed.activeView === "recruiter"
        ? hasClubAdminAccess(profile)
          ? "recruiter"
          : "student"
        : parsed.activeView === "student"
          ? "student"
          : "student",
  };
}

export function readDemoSession() {
  if (typeof window === "undefined") {
    return defaultDemoSession;
  }

  const raw = window.localStorage.getItem(DEMO_SESSION_STORAGE_KEY);
  if (!raw) {
    return defaultDemoSession;
  }

  try {
    return sanitizeDemoSession(JSON.parse(raw));
  } catch {
    return defaultDemoSession;
  }
}

export function writeDemoSession(session: DemoSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify(sanitizeDemoSession(session)),
  );
}
