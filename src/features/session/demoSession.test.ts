import { describe, expect, it } from "vitest";
import {
  canManageClub,
  defaultDemoSession,
  getDemoProfile,
  hasClubAdminAccess,
  sanitizeDemoSession,
} from "./demoSession";

describe("demo session helpers", () => {
  it("defaults to the student profile in student view", () => {
    expect(sanitizeDemoSession(undefined)).toEqual(defaultDemoSession);
    expect(getDemoProfile(defaultDemoSession.profileId).adminClubIds).toEqual([]);
  });

  it("does not allow recruiter view without club admin access", () => {
    expect(
      sanitizeDemoSession({
        profileId: "student-default",
        activeView: "recruiter",
      }),
    ).toEqual(defaultDemoSession);
  });

  it("keeps recruiter view for club admins and scopes management by club id", () => {
    const session = sanitizeDemoSession({
      profileId: "robotics-admin",
      activeView: "recruiter",
    });
    const profile = getDemoProfile(session.profileId);

    expect(session.activeView).toBe("recruiter");
    expect(hasClubAdminAccess(profile)).toBe(true);
    expect(canManageClub(profile, "robotics-lab")).toBe(true);
    expect(canManageClub(profile, "campus-voice")).toBe(false);
  });
});
