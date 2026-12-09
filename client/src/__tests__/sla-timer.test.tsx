import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SLATimer } from "@/components/complaints/SLATimer";
import type { ISLA } from "@/types/complaint";

describe("SLATimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders non-empty overdue time and red progress style when deadline is in the past", () => {
    const createdAt = new Date("2026-12-05T12:00:00.000Z");
    const slaHours = 24;
    const deadline = new Date(createdAt.getTime() + slaHours * 3600 * 1000).toISOString();

    const sla: ISLA = {
      deadline,
      breached: false,
      warningEmailSent: false,
      escalationLevel: 0,
      escalationLog: [],
    };

    const { container } = render(<SLATimer sla={sla} category="water" />);
    const statusText = screen.getByText(/Overdue by \d+h \d+m/);
    expect(statusText).toBeInTheDocument();
    expect(container.querySelector(".bg-red-600")).not.toBeNull();
  });

  it("renders breached banner when sla.breached is true", () => {
    const sla: ISLA = {
      deadline: "2026-12-08T12:00:00.000Z",
      breached: true,
      warningEmailSent: true,
      escalationLevel: 1,
      escalationLog: [],
    };

    const { container } = render(<SLATimer sla={sla} category="pothole" />);
    expect(screen.getByText(/SLA Breached - Escalated to Level 1/)).toBeInTheDocument();
    expect(container.querySelector(".bg-red-50")).not.toBeNull();
  });
});
