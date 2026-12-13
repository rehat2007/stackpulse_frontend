import { describe, expect, it } from "vitest";
import { fmt, initials, relativeDayGroup } from "../src/lib/format";
import { PLANS } from "../src/lib/plans";

describe("format helpers", () => {
  it("formats milliseconds", () => {
    expect(fmt.ms(840)).toBe("840 ms");
    expect(fmt.ms(1240)).toBe("1.24 s");
    expect(fmt.ms(12_400)).toBe("12.4 s");
    expect(fmt.ms(null)).toBe("—");
  });

  it("formats intervals", () => {
    expect(fmt.interval(30)).toBe("30s");
    expect(fmt.interval(300)).toBe("5 min");
  });

  it("derives initials", () => {
    expect(initials("Alex Rivera")).toBe("AR");
    expect(initials("Priya")).toBe("P");
  });

  it("groups relative days", () => {
    expect(relativeDayGroup(new Date().toISOString())).toBe("Today");
    expect(relativeDayGroup(new Date(Date.now() - 86_400_000).toISOString())).toBe(
      "Yesterday"
    );
  });
});

describe("plan config", () => {
  it("mirrors the backend Free/Pro/Team limits", () => {
    expect(PLANS.free.monitors).toBe(10);
    expect(PLANS.pro.minIntervalSec).toBe(30);
    expect(PLANS.team.historyDays).toBe(365);
  });
});
