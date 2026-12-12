import { describe, expect, it } from "vitest";
import {
  messageTimeLabel,
  sessionMatchesQuery,
  sessionTimeGroup,
  sessionTimeLabel,
} from "./agent-chat-session-groups.js";

// A Wednesday afternoon in local time.
const NOW = new Date(2026, 11, 9, 15, 30);
const at = (year: number, month: number, day: number, hour = 10) => new Date(year, month, day, hour).toISOString();

describe("sessionTimeGroup", () => {
  it("groups by calendar day, not by 24-hour windows", () => {
    expect(sessionTimeGroup(at(2026, 11, 9, 0), NOW)).toBe("today");
    expect(sessionTimeGroup(at(2026, 11, 8, 23), NOW)).toBe("yesterday");
    expect(sessionTimeGroup(at(2026, 11, 3), NOW)).toBe("week");
    expect(sessionTimeGroup(at(2026, 11, 2), NOW)).toBe("month");
    expect(sessionTimeGroup(at(2026, 10, 10), NOW)).toBe("month");
    expect(sessionTimeGroup(at(2026, 10, 9), NOW)).toBe("older");
  });

  it("treats a future or unreadable time as today", () => {
    expect(sessionTimeGroup(at(2026, 11, 12), NOW)).toBe("today");
    expect(sessionTimeGroup("not a date", NOW)).toBe("today");
  });
});

describe("sessionTimeLabel", () => {
  it("shows the clock today, a word for yesterday, and a date further back", () => {
    expect(sessionTimeLabel(at(2026, 11, 9, 9), NOW, "en", "Yesterday")).toBe("09:00 AM");
    expect(sessionTimeLabel(at(2026, 11, 8), NOW, "en", "Yesterday")).toBe("Yesterday");
    expect(sessionTimeLabel(at(2026, 11, 7), NOW, "en", "Yesterday")).toBe("Mon");
    expect(sessionTimeLabel(at(2026, 10, 2), NOW, "en", "Yesterday")).toBe("11/2");
    expect(sessionTimeLabel(at(2025, 10, 2), NOW, "en", "Yesterday")).toBe("11/2/2025");
    expect(sessionTimeLabel("nope", NOW, "en", "Yesterday")).toBe("");
  });
});

describe("sessionMatchesQuery", () => {
  it("ignores case, width and surrounding spaces", () => {
    expect(sessionMatchesQuery("Quarterly Review", "  review ")).toBe(true);
    expect(sessionMatchesQuery("ＧＭＶ 周报", "gmv")).toBe(true);
    expect(sessionMatchesQuery("Pricing ideas", "stock")).toBe(false);
    expect(sessionMatchesQuery("Anything", "")).toBe(true);
  });
});

describe("messageTimeLabel", () => {
  it("shows the clock today, yesterday with the clock, and a date with the clock before that", () => {
    expect(messageTimeLabel(at(2026, 11, 9, 9), NOW, "en", "Yesterday")).toBe("09:00 AM");
    expect(messageTimeLabel(at(2026, 11, 8, 9), NOW, "en", "Yesterday")).toBe("Yesterday 09:00 AM");
    expect(messageTimeLabel(at(2026, 10, 2, 9), NOW, "en", "Yesterday")).toBe("11/2 09:00 AM");
    expect(messageTimeLabel(at(2025, 10, 2, 9), NOW, "en", "Yesterday")).toBe("11/2/2025 09:00 AM");
    expect(messageTimeLabel("nope", NOW, "en", "Yesterday")).toBe("");
  });
});
