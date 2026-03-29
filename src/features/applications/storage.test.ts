import { describe, expect, it } from "vitest";
import { demoMatchingBundle } from "../matching/matcher";
import {
  buildApplicationRecord,
  buildRecruiterCandidates,
  getRecruiterPriorityMeta,
} from "./storage";

describe("application storage helpers", () => {
  it("captures a reusable match snapshot when applying", () => {
    const match = demoMatchingBundle.topMatches[0];
    const application = buildApplicationRecord(
      match,
      demoMatchingBundle,
      new Date("2026-03-29T10:30:00.000Z"),
    );

    expect(application.clubId).toBe(match.club.id);
    expect(application.matchScore).toBe(match.score);
    expect(application.reasonHighlights).toEqual(match.reasons);
    expect(application.fitTags.length).toBeGreaterThan(0);
    expect(application.applicantTags).toContain(demoMatchingBundle.persona.tags[0]);
  });

  it("derives recruiter priority from stored application snapshots", () => {
    const immediate = {
      ...buildApplicationRecord(
        demoMatchingBundle.topMatches[0],
        demoMatchingBundle,
        new Date("2026-03-29T10:30:00.000Z"),
      ),
      matchScore: 93,
      timeConflictLevel: "none" as const,
    };
    const followUp = {
      ...buildApplicationRecord(
        demoMatchingBundle.topMatches[3],
        demoMatchingBundle,
        new Date("2026-03-29T10:45:00.000Z"),
      ),
      matchScore: 84,
      timeConflictLevel: "light" as const,
    };

    expect(getRecruiterPriorityMeta(immediate).priority).toBe("immediate");
    expect(getRecruiterPriorityMeta(followUp).priority).toBe("follow-up");

    const queue = buildRecruiterCandidates([followUp, immediate]);
    expect(queue[0]?.clubId).toBe(immediate.clubId);
    expect(queue[0]?.priorityLabel).toBe("立即联系");
    expect(queue[1]?.priorityLabel).toBe("本周跟进");
  });
});
