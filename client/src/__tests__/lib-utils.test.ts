import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCategoryLabel, getStatusColor, timeAgo } from "@/lib/utils";

describe("lib/utils pure helpers", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns expected status color tokens for every known status and fallback", () => {
    expect(getStatusColor("pending")).toContain("red");
    expect(getStatusColor("in_progress")).toContain("orange");
    expect(getStatusColor("resolved")).toContain("green");
    expect(getStatusColor("unknown_status")).toContain("muted");
  });

  it("returns expected category label for every known category and fallback", () => {
    expect(getCategoryLabel("pothole")).toBe("Pothole");
    expect(getCategoryLabel("garbage")).toBe("Garbage Dump");
    expect(getCategoryLabel("water")).toBe("Water Issue");
    expect(getCategoryLabel("streetlight")).toBe("Streetlight");
    expect(getCategoryLabel("road")).toBe("Road Damage");
    expect(getCategoryLabel("drainage")).toBe("Drainage");
    expect(getCategoryLabel("other")).toBe("Other");
    expect(getCategoryLabel("nonexistent_category")).toBe("Other");
  });

  it("formats relative timeAgo strings against a pinned clock", () => {
    expect(timeAgo("2026-12-09T11:59:45.000Z")).toBe("just now");
    expect(timeAgo("2026-12-09T11:59:00.000Z")).toBe("1 minute ago");
    expect(timeAgo("2026-12-09T11:45:00.000Z")).toBe("15 minutes ago");
    expect(timeAgo("2026-12-09T09:00:00.000Z")).toBe("3 hours ago");
    expect(timeAgo("2026-12-07T12:00:00.000Z")).toBe("2 days ago");
    expect(timeAgo("2026-10-09T12:00:00.000Z")).toBe("2 months ago");
    expect(timeAgo("2024-12-09T12:00:00.000Z")).toBe("2 years ago");
  });
});
