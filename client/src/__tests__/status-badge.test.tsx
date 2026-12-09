import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/components/complaints/StatusBadge";

describe("StatusBadge", () => {
  it("renders pending status label with red color token", () => {
    render(<StatusBadge status="pending" />);
    const badge = screen.getByText("pending");
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain("red");
  });

  it("renders in_progress status label with orange color token", () => {
    render(<StatusBadge status="in_progress" />);
    const badge = screen.getByText("in progress");
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain("orange");
  });

  it("renders resolved status label with green color token", () => {
    render(<StatusBadge status="resolved" />);
    const badge = screen.getByText("resolved");
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain("green");
  });
});
