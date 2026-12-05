import { Complaint, type IComplaint } from "../models/Complaint";
import { Notification } from "../models/Notification";
import type { IUser } from "../models/User";
import { getIO } from "../socket";
import { sendEscalationEmail } from "./emailService";

export const SLA_HOURS: Record<string, number> = {
  water: 24,
  pothole: 72,
  garbage: 48,
  streetlight: 48,
  road: 72,
  drainage: 48,
  other: 72,
};

// Municipal time is always evaluated in IST (UTC+05:30), independent of server process.env.TZ.
const IST_OFFSET_MS = 5.5 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;

// Fixed recurring Indian National / Municipal Public Holidays (MM-DD in IST)
export const DEFAULT_PUBLIC_HOLIDAYS: readonly string[] = [
  "01-26", // Republic Day
  "05-01", // Maharashtra Day / Labour Day
  "08-15", // Independence Day
  "10-02", // Gandhi Jayanti
  "12-25", // Christmas Day
];

const CLOSED_OR_PAUSED_STATUSES = new Set([
  "resolved",
  "verified_resolved",
  "rejected",
  "awaiting_citizen_verification",
  "resolution_submitted",
]);

type EscalationComplaint = Omit<IComplaint, "submittedBy" | "assignedTo"> & {
  submittedBy: IUser;
  assignedTo?: IUser;
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Checks whether an IST-shifted Date (read via UTC getters) falls on a weekend or public holiday.
 * Using IST-offset epoch milliseconds + UTC getters makes this invariant to server TZ changes.
 */
export function isNonWorkingDayIST(
  istShiftedDate: Date,
  holidays: readonly string[] = DEFAULT_PUBLIC_HOLIDAYS
): boolean {
  const dayOfWeek = istShiftedDate.getUTCDay(); // 0 = Sunday, 6 = Saturday
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return true;
  }

  const mmdd = `${pad2(istShiftedDate.getUTCMonth() + 1)}-${pad2(istShiftedDate.getUTCDate())}`;
  const yyyymmdd = `${istShiftedDate.getUTCFullYear()}-${mmdd}`;
  return holidays.includes(mmdd) || holidays.includes(yyyymmdd);
}

/**
 * Adds `durationMs` of working (non-weekend, non-holiday) time in IST starting from `startDate`.
 */
export function addWorkingDurationMs(
  startDate: Date,
  durationMs: number,
  holidays: readonly string[] = DEFAULT_PUBLIC_HOLIDAYS
): Date {
  let remainingMs = Math.max(0, durationMs);
  let istMs = startDate.getTime() + IST_OFFSET_MS;

  while (remainingMs > 0) {
    const istDate = new Date(istMs);
    const msIntoDay = ((istMs % DAY_MS) + DAY_MS) % DAY_MS;
    const msToNextMidnight = DAY_MS - msIntoDay;

    if (isNonWorkingDayIST(istDate, holidays)) {
      istMs += msToNextMidnight;
      continue;
    }

    if (remainingMs <= msToNextMidnight) {
      istMs += remainingMs;
      remainingMs = 0;
    } else {
      istMs += msToNextMidnight;
      remainingMs -= msToNextMidnight;
    }
  }

  return new Date(istMs - IST_OFFSET_MS);
}

/**
 * Computes elapsed working milliseconds in IST between `startDate` and `endDate`,
 * skipping weekends and public holidays.
 */
export function computeWorkingDurationMs(
  startDate: Date,
  endDate: Date,
  holidays: readonly string[] = DEFAULT_PUBLIC_HOLIDAYS
): number {
  const startMs = startDate.getTime();
  const endMs = endDate.getTime();
  if (endMs <= startMs) return 0;

  let workingMs = 0;
  let cursorIstMs = startMs + IST_OFFSET_MS;
  const endIstMs = endMs + IST_OFFSET_MS;

  while (cursorIstMs < endIstMs) {
    const istDate = new Date(cursorIstMs);
    const msIntoDay = ((cursorIstMs % DAY_MS) + DAY_MS) % DAY_MS;
    const msToNextMidnight = DAY_MS - msIntoDay;
    const sliceEndIstMs = Math.min(endIstMs, cursorIstMs + msToNextMidnight);

    if (!isNonWorkingDayIST(istDate, holidays)) {
      workingMs += sliceEndIstMs - cursorIstMs;
    }

    cursorIstMs = sliceEndIstMs;
  }

  return workingMs;
}

export function getSLADeadline(
  category: string,
  fromDate: Date = new Date(),
  holidays: readonly string[] = DEFAULT_PUBLIC_HOLIDAYS
): Date {
  const hours = SLA_HOURS[category] ?? 72;
  return addWorkingDurationMs(fromDate, hours * 3600 * 1000, holidays);
}

export function getSLAWarningDelay(category: string): number {
  return (SLA_HOURS[category] ?? 72) * 0.8 * 3600 * 1000;
}

export function getSLABreachDelay(category: string): number {
  return (SLA_HOURS[category] ?? 72) * 3600 * 1000;
}

/**
 * Determines whether SLA is breached at `now`. Breaches when `now >= deadline` and not paused/closed.
 */
export function isSLABreached(
  complaint: Pick<IComplaint, "status" | "sla">,
  now: Date = new Date()
): boolean {
  if (CLOSED_OR_PAUSED_STATUSES.has(complaint.status) || complaint.sla?.paused) {
    return false;
  }
  return now.getTime() >= new Date(complaint.sla.deadline).getTime();
}

/**
 * Pauses the active SLA countdown while awaiting citizen verification (or upon resolution).
 */
export async function pauseSLA(
  complaintId: string,
  atDate: Date = new Date(),
  holidays: readonly string[] = DEFAULT_PUBLIC_HOLIDAYS
): Promise<IComplaint | null> {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint || complaint.sla.paused) {
    return complaint;
  }

  const deadline = new Date(complaint.sla.deadline);
  const pausedRemainingMs =
    atDate.getTime() >= deadline.getTime()
      ? 0
      : computeWorkingDurationMs(atDate, deadline, holidays);

  complaint.sla.paused = true;
  complaint.sla.pausedAt = atDate;
  complaint.sla.pausedRemainingMs = pausedRemainingMs;
  await complaint.save();
  return complaint;
}

/**
 * Resumes SLA countdown when a paused or previously resolved complaint is reopened.
 * Restores remaining working SLA budget from `reopenedAt` (respecting weekend/holiday rollover).
 */
export async function resumeSLA(
  complaintId: string,
  reopenedAt: Date = new Date(),
  holidays: readonly string[] = DEFAULT_PUBLIC_HOLIDAYS
): Promise<IComplaint | null> {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    return null;
  }

  const pauseAnchor = complaint.sla.pausedAt || complaint.resolvedAt;
  if (!pauseAnchor) {
    // Never paused or resolved; nothing to shift
    complaint.sla.paused = false;
    await complaint.save();
    return complaint;
  }

  const pausedDurationMs = Math.max(0, reopenedAt.getTime() - new Date(pauseAnchor).getTime());
  complaint.sla.totalPausedMs = (complaint.sla.totalPausedMs || 0) + pausedDurationMs;

  if (complaint.sla.pausedRemainingMs !== undefined && complaint.sla.pausedRemainingMs !== null) {
    if (complaint.sla.pausedRemainingMs > 0) {
      complaint.sla.deadline = addWorkingDurationMs(
        reopenedAt,
        complaint.sla.pausedRemainingMs,
        holidays
      );
      complaint.sla.breached = false;
    } else {
      complaint.sla.deadline = new Date(reopenedAt.getTime());
      complaint.sla.breached = true;
    }
  } else {
    const oldDeadline = new Date(complaint.sla.deadline);
    const remaining = computeWorkingDurationMs(new Date(pauseAnchor), oldDeadline, holidays);
    if (remaining > 0) {
      complaint.sla.deadline = addWorkingDurationMs(reopenedAt, remaining, holidays);
      complaint.sla.breached = false;
    } else {
      complaint.sla.deadline = new Date(reopenedAt.getTime());
      complaint.sla.breached = true;
    }
  }

  complaint.sla.paused = false;
  complaint.sla.pausedAt = undefined;
  complaint.sla.pausedRemainingMs = undefined;
  await complaint.save();
  return complaint;
}

export async function checkAndEscalate(
  complaintId: string,
  now: Date = new Date()
): Promise<void> {
  const complaint = await Complaint.findById(complaintId)
    .populate<{ submittedBy: IUser }>("submittedBy")
    .populate<{ assignedTo?: IUser }>("assignedTo");

  const populatedComplaint = complaint as
    | (EscalationComplaint & { save: () => Promise<IComplaint> })
    | null;

  if (
    !populatedComplaint ||
    CLOSED_OR_PAUSED_STATUSES.has(populatedComplaint.status) ||
    populatedComplaint.sla.paused
  ) {
    console.log(`SLA escalation skipped for complaint ${complaintId}`);
    return;
  }

  if (now.getTime() < populatedComplaint.sla.deadline.getTime()) {
    console.log(`SLA deadline not breached for complaint ${complaintId}`);
    return;
  }

  const newLevel = Math.min(populatedComplaint.sla.escalationLevel + 1, 2);
  populatedComplaint.sla.escalationLevel = newLevel;
  populatedComplaint.sla.breached = true;
  populatedComplaint.sla.escalationLog.push({
    level: newLevel,
    escalatedAt: now,
    reason: "SLA deadline breached - auto-escalated",
  });

  await populatedComplaint.save();

  const io = getIO();
  io.emit("complaint_escalated", {
    complaintId,
    escalationLevel: newLevel,
    title: populatedComplaint.title,
  });

  await Notification.create({
    userId: populatedComplaint.submittedBy.clerkId,
    type: "escalation",
    message: `Your complaint "${populatedComplaint.title}" has been escalated to level ${newLevel}`,
    complaintId: populatedComplaint._id,
  });

  await sendEscalationEmail(
    populatedComplaint.assignedTo?.email || process.env.EMAIL_USER || "",
    {
      id: complaintId,
      title: populatedComplaint.title,
      location: populatedComplaint.location.address,
    },
    newLevel
  );

  console.log(`Complaint ${complaintId} escalated to level ${newLevel}`);
}
