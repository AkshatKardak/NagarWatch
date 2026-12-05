import { Complaint } from "../models/Complaint";
import { Notification } from "../models/Notification";
import { runSLACheck, startSLAChecker } from "../jobs/slaChecker";
import {
  SLA_HOURS,
  DEFAULT_PUBLIC_HOLIDAYS,
  getSLADeadline,
  getSLAWarningDelay,
  getSLABreachDelay,
  isSLABreached,
  isNonWorkingDayIST,
  addWorkingDurationMs,
  computeWorkingDurationMs,
  pauseSLA,
  resumeSLA,
  checkAndEscalate,
} from "../services/slaService";
import { submitResolutionProof, verifyCitizenResolution, reopenComplaint } from "../services/complaints/verification.service";
import { setupMemoryDB, teardownMemoryDB, clearDB, createTestUser, createTestComplaint } from "./helpers/testDb";

describe("Flow 2: SLA Breach Detection, Clock Edge Cases & Rollover", () => {
  beforeAll(async () => {
    await setupMemoryDB();
  });

  afterAll(async () => {
    await teardownMemoryDB();
  });

  beforeEach(async () => {
    jest.useRealTimers();
    await clearDB();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("should calculate category-specific SLA deadlines dynamically with fake timers", () => {
    const fixedTime = new Date("2026-06-01T12:00:00.000Z"); // Monday (Tue/Wed/Thu are working days)
    jest.useFakeTimers();
    jest.setSystemTime(fixedTime);

    const waterDeadline = getSLADeadline("water");
    const garbageDeadline = getSLADeadline("garbage");
    const potholeDeadline = getSLADeadline("pothole");

    expect((waterDeadline.getTime() - fixedTime.getTime()) / (3600 * 1000)).toBe(SLA_HOURS.water);
    expect((garbageDeadline.getTime() - fixedTime.getTime()) / (3600 * 1000)).toBe(SLA_HOURS.garbage);
    expect((potholeDeadline.getTime() - fixedTime.getTime()) / (3600 * 1000)).toBe(SLA_HOURS.pothole);

    expect(getSLAWarningDelay("water")).toBe(24 * 0.8 * 3600 * 1000);
    expect(getSLABreachDelay("water")).toBe(24 * 3600 * 1000);
    // Fallback category uses 72h default
    expect(getSLABreachDelay("unknown_category")).toBe(72 * 3600 * 1000);

    jest.useRealTimers();
  });

  it("should not breach 1ms before deadline, but breach exactly at deadline and 1 second after", async () => {
    const user = await createTestUser({ clerkId: "user_exact_boundary" });
    const exactDeadline = new Date("2026-06-10T10:00:00.000Z");

    const complaint = await createTestComplaint(user._id, {
      category: "water",
      status: "in_progress",
      sla: {
        deadline: exactDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });

    // 1 ms BEFORE deadline -> NOT breached
    const oneMsBefore = new Date(exactDeadline.getTime() - 1);
    expect(isSLABreached(complaint, oneMsBefore)).toBe(false);
    await checkAndEscalate(complaint._id.toString(), oneMsBefore);
    await runSLACheck(oneMsBefore);
    let fresh = await Complaint.findById(complaint._id);
    expect(fresh?.sla.breached).toBe(false);
    expect(fresh?.sla.escalationLevel).toBe(0);

    // EXACTLY AT deadline (t === deadline) -> breached (escalates to level 1)
    expect(isSLABreached(complaint, exactDeadline)).toBe(true);
    await runSLACheck(exactDeadline);
    fresh = await Complaint.findById(complaint._id);
    expect(fresh?.sla.breached).toBe(true);
    expect(fresh?.sla.escalationLevel).toBe(1);

    // Create a second complaint tested at 1 SECOND AFTER deadline (t === deadline + 1000ms)
    const complaintPlusOne = await createTestComplaint(user._id, {
      category: "water",
      status: "pending",
      sla: {
        deadline: exactDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });

    const oneSecAfter = new Date(exactDeadline.getTime() + 1000);
    expect(isSLABreached(complaintPlusOne, oneSecAfter)).toBe(true);
    await runSLACheck(oneSecAfter);
    const freshPlusOne = await Complaint.findById(complaintPlusOne._id);
    expect(freshPlusOne?.sla.breached).toBe(true);
    expect(freshPlusOne?.sla.escalationLevel).toBe(1);
  });

  it("should roll over SLA hours across weekends and Indian public holidays (Jan 26, Oct 2, custom)", () => {
    // 1. Weekend rollover: Friday 2026-06-05 17:30 IST (12:00 UTC) + 24h water SLA -> skips Sat Jun 6 & Sun Jun 7 -> Monday Jun 8 17:30 IST
    const fridayStart = new Date("2026-06-05T12:00:00.000Z");
    const mondayDeadline = getSLADeadline("water", fridayStart);
    expect(mondayDeadline.toISOString()).toBe("2026-06-08T12:00:00.000Z");

    // 2. Weekend + Republic Day (26 Jan 2026 is a Monday) rollover:
    // Friday 2026-01-23 12:00 UTC + 24h -> skips Sat 24, Sun 25, Mon Jan 26 (Republic Day) -> Tue 2026-01-27 12:00 UTC
    const preRepublicDay = new Date("2026-01-23T12:00:00.000Z");
    const postRepublicDayDeadline = getSLADeadline("water", preRepublicDay);
    expect(postRepublicDayDeadline.toISOString()).toBe("2026-01-27T12:00:00.000Z");

    // 3. Mid-week Gandhi Jayanti (Oct 2, 2026 is a Friday):
    // Thursday Oct 1 12:00 UTC + 48h garbage SLA -> skips Fri Oct 2, Sat Oct 3, Sun Oct 4 -> Tue Oct 6 12:00 UTC
    const oct1Start = new Date("2026-10-01T12:00:00.000Z");
    const postHolidayWeekendDeadline = getSLADeadline("garbage", oct1Start);
    expect(postHolidayWeekendDeadline.toISOString()).toBe("2026-10-06T12:00:00.000Z");

    // 4. Custom holiday override on a normal Tuesday
    const monStart = new Date("2026-06-01T12:00:00.000Z");
    const customHolidayDeadline = getSLADeadline("water", monStart, [
      ...DEFAULT_PUBLIC_HOLIDAYS,
      "2026-06-02",
    ]);
    expect(customHolidayDeadline.toISOString()).toBe("2026-06-03T12:00:00.000Z");

    // Zero duration & inverted interval helpers
    expect(addWorkingDurationMs(monStart, 0).toISOString()).toBe(monStart.toISOString());
    expect(computeWorkingDurationMs(mondayDeadline, fridayStart)).toBe(0);
    // Elapsed working hours over a weekend is still exact 24h
    expect(computeWorkingDurationMs(fridayStart, mondayDeadline)).toBe(24 * 3600 * 1000);
    expect(isNonWorkingDayIST(new Date("2026-01-26T10:00:00.000Z"))).toBe(true);
  });

  it("should produce identical UTC deadlines regardless of server timezone (TZ change invariance)", () => {
    // Late evening UTC = next calendar day in IST (2026-01-25 20:00 UTC = 2026-01-26 01:30 IST Republic Day!)
    const borderlineUtc = new Date("2026-01-25T20:00:00.000Z");
    const originalTz = process.env.TZ;

    const resultsByTz: Record<string, string> = {};
    for (const tz of ["UTC", "Asia/Kolkata", "America/New_York", "Pacific/Auckland"]) {
      process.env.TZ = tz;
      resultsByTz[tz] = getSLADeadline("water", borderlineUtc).toISOString();
    }

    process.env.TZ = originalTz;

    expect(resultsByTz["UTC"]).toBe(resultsByTz["Asia/Kolkata"]);
    expect(resultsByTz["UTC"]).toBe(resultsByTz["America/New_York"]);
    expect(resultsByTz["UTC"]).toBe(resultsByTz["Pacific/Auckland"]);
    // Because 20:00 UTC on Jan 25 is already Jan 26 01:30 IST (Republic Day), SLA waits until Jan 27 00:00 IST -> Jan 28 00:00 IST = 2026-01-27T18:30:00.000Z
    expect(resultsByTz["UTC"]).toBe("2026-01-27T18:30:00.000Z");
  });

  it("should pause SLA while awaiting citizen verification and resume with preserved working budget on reopen", async () => {
    const citizen = await createTestUser({ clerkId: "user_sla_pause_citizen" });
    const authority = await createTestUser({ clerkId: "user_sla_pause_auth", role: "authority" });

    // Created Monday Jun 1 10:00 UTC, garbage SLA (48h) -> Wed Jun 3 10:00 UTC
    const tCreated = new Date("2026-06-01T10:00:00.000Z");
    const initialDeadline = getSLADeadline("garbage", tCreated);
    expect(initialDeadline.toISOString()).toBe("2026-06-03T10:00:00.000Z");

    const complaint = await createTestComplaint(citizen._id, {
      category: "garbage",
      status: "in_progress",
      assignedTo: authority._id,
      sla: {
        deadline: initialDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });

    // After 24h (Tue Jun 2 10:00 UTC), authority submits proof and pauses SLA with 24h left
    const tSubmitted = new Date("2026-06-02T10:00:00.000Z");
    await submitResolutionProof({
      complaintId: complaint._id.toString(),
      afterImageUrl: "https://example.com/after.jpg",
      note: "Cleared waste",
      userId: authority._id,
    });
    // Explicitly anchor pause time & remaining working budget at tSubmitted for deterministic clock replay
    await Complaint.findByIdAndUpdate(complaint._id, {
      "sla.paused": false,
      "sla.pausedAt": undefined,
      "sla.pausedRemainingMs": undefined,
    });
    const pausedComplaint = (await pauseSLA(complaint._id.toString(), tSubmitted))!;

    expect(pausedComplaint.status).toBe("awaiting_citizen_verification");
    expect(pausedComplaint.sla.paused).toBe(true);
    expect(pausedComplaint.sla.pausedRemainingMs).toBe(24 * 3600 * 1000);
    expect(isSLABreached(pausedComplaint, new Date("2026-06-04T12:00:00.000Z"))).toBe(false);

    // Calling pauseSLA again while already paused is a safe no-op
    await pauseSLA(complaint._id.toString(), tSubmitted);

    // Advance past original deadline (Thu Jun 4 10:00 UTC) -> checker MUST NOT breach while awaiting citizen
    const duringCitizenWait = new Date("2026-06-04T10:00:00.000Z");
    await runSLACheck(duringCitizenWait);
    await checkAndEscalate(complaint._id.toString(), duringCitizenWait);
    const stillPaused = await Complaint.findById(complaint._id);
    expect(stillPaused?.sla.breached).toBe(false);
    expect(stillPaused?.sla.escalationLevel).toBe(0);

    // Citizen rejects & reopens via reopenComplaint on Fri Jun 5 10:00 UTC -> remaining 24h working budget rolls over Sat/Sun to Mon Jun 8 10:00 UTC!
    await reopenComplaint({
      complaintId: complaint._id.toString(),
      userId: citizen._id,
      rejectionReason: "Debris remains on sidewalk",
    });
    // Replay resumeSLA from Fri Jun 5 10:00 UTC against the stored pause anchor (tSubmitted)
    await Complaint.findByIdAndUpdate(complaint._id, {
      "sla.paused": true,
      "sla.pausedAt": tSubmitted,
      "sla.pausedRemainingMs": 24 * 3600 * 1000,
      "sla.totalPausedMs": 0,
    });
    const tReopened = new Date("2026-06-05T10:00:00.000Z");
    const reopened = (await resumeSLA(complaint._id.toString(), tReopened))!;

    expect(reopened.status).toBe("reopened");
    expect(reopened.sla.paused).toBe(false);
    expect(reopened.sla.breached).toBe(false);
    expect(reopened.sla.totalPausedMs).toBe(3 * 24 * 3600 * 1000);
    expect(new Date(reopened.sla.deadline).toISOString()).toBe("2026-06-08T10:00:00.000Z");
  });

  it("should restore remaining SLA (or keep breach state) when a complaint is reopened after resolution", async () => {
    const citizen = await createTestUser({ clerkId: "user_reopen_after_res" });

    // Case A: Resolved with 10h working budget remaining, reopened 5 days later
    const monDeadline = new Date("2026-06-08T14:00:00.000Z"); // 14:00 UTC
    const monResolvedAt = new Date("2026-06-08T04:00:00.000Z"); // 10h before deadline

    const c1 = await createTestComplaint(citizen._id, {
      category: "water",
      status: "verified_resolved",
      resolvedAt: monResolvedAt,
      sla: {
        deadline: monDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });

    // Reopen on Sat Jun 13 08:00 UTC (using verified_resolved resolvedAt anchor without explicit pausedRemainingMs)
    const satReopen = new Date("2026-06-13T08:00:00.000Z");
    const c1Resumed = await resumeSLA(c1._id.toString(), satReopen);
    expect(c1Resumed?.sla.breached).toBe(false);
    // Weekend rolls to Monday Jun 15 00:00 IST (Jun 14 18:30 UTC) + 10h = Jun 15 10:00 IST (Jun 15 04:30 UTC)
    expect(c1Resumed?.sla.deadline.toISOString()).toBe("2026-06-15T04:30:00.000Z");

    // Case B: Resolved AFTER already breaching SLA -> reopening keeps breached=true & escalates cleanly
    const c2 = await createTestComplaint(citizen._id, {
      category: "water",
      status: "resolved",
      resolvedAt: new Date("2026-06-09T10:00:00.000Z"),
      sla: {
        deadline: new Date("2026-06-08T10:00:00.000Z"),
        breached: true,
        warningEmailSent: true,
        escalationLevel: 1,
        escalationLog: [],
      },
    });
    const c2Resumed = await resumeSLA(c2._id.toString(), new Date("2026-06-10T10:00:00.000Z"));
    expect(c2Resumed?.sla.breached).toBe(true);

    // Case C: Paused AFTER deadline already expired -> pausedRemainingMs === 0 -> resumeSLA keeps breached=true
    const c2b = await createTestComplaint(citizen._id, {
      category: "water",
      status: "in_progress",
      sla: {
        deadline: new Date("2026-06-08T10:00:00.000Z"),
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });
    const c2bPaused = await pauseSLA(c2b._id.toString(), new Date("2026-06-08T12:00:00.000Z"));
    expect(c2bPaused?.sla.pausedRemainingMs).toBe(0);
    const c2bResumed = await resumeSLA(c2b._id.toString(), new Date("2026-06-09T12:00:00.000Z"));
    expect(c2bResumed?.sla.breached).toBe(true);

    // Verify verifyCitizenResolution sets resolvedAt cleanly
    const c3 = await createTestComplaint(citizen._id, {
      status: "awaiting_citizen_verification",
      sla: {
        deadline: monDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
        paused: true,
        pausedAt: monResolvedAt,
      },
    });
    const verified = await verifyCitizenResolution({ complaintId: c3._id.toString(), userId: citizen._id });
    expect(verified.status).toBe("verified_resolved");
    expect(verified.resolvedAt).toBeDefined();

    // Defensive null checks for missing complaint ids & non-paused complaint
    expect(await pauseSLA("507f1f77bcf86cd799439099")).toBeNull();
    expect(await resumeSLA("507f1f77bcf86cd799439099")).toBeNull();
    const neverPaused = await createTestComplaint(citizen._id, { status: "pending" });
    const unshifted = await resumeSLA(neverPaused._id.toString());
    expect(unshifted?.sla.paused).toBe(false);
  });

  it("should detect overdue complaints and escalate to level 1 with escalation log and notification", async () => {
    const user = await createTestUser({ clerkId: "user_breached_sla" });
    const pastDeadline = new Date(Date.now() - 3600 * 1000);

    const complaint = await createTestComplaint(user._id, {
      category: "water",
      status: "in_progress",
      sla: {
        deadline: pastDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });

    await runSLACheck();

    const escalated = await Complaint.findById(complaint._id);
    expect(escalated?.sla.breached).toBe(true);
    expect(escalated?.sla.escalationLevel).toBe(1);
    expect(escalated?.sla.escalationLog).toHaveLength(1);
    expect(escalated?.sla.escalationLog?.[0]?.level).toBe(1);
    expect(escalated?.sla.escalationLog?.[0]?.reason).toContain("SLA deadline breached");

    const notifications = await Notification.find({ userId: user.clerkId });
    expect(notifications.length).toBeGreaterThanOrEqual(1);
    expect(notifications[0]?.type).toBe("escalation");
    expect(notifications[0]?.message).toContain("escalated to level 1");
  });

  it("should cap escalation level at level 2 upon subsequent breach checks", async () => {
    const user = await createTestUser({ clerkId: "user_multi_escalate" });
    const pastDeadline = new Date(Date.now() - 3600 * 1000);

    const complaint = await createTestComplaint(user._id, {
      category: "pothole",
      status: "pending",
      sla: {
        deadline: pastDeadline,
        breached: true,
        warningEmailSent: true,
        escalationLevel: 1,
        escalationLog: [
          { level: 1, escalatedAt: new Date(Date.now() - 2000), reason: "First breach" },
        ],
      },
    });

    await checkAndEscalate(complaint._id.toString());

    let updated = await Complaint.findById(complaint._id);
    expect(updated?.sla.escalationLevel).toBe(2);
    expect(updated?.sla.escalationLog).toHaveLength(2);

    await checkAndEscalate(complaint._id.toString());
    updated = await Complaint.findById(complaint._id);
    expect(updated?.sla.escalationLevel).toBe(2);
  });

  it("should ignore resolved complaints even when their deadline has passed", async () => {
    const user = await createTestUser({ clerkId: "user_resolved_sla" });
    const pastDeadline = new Date(Date.now() - 100000);

    const complaint = await createTestComplaint(user._id, {
      category: "pothole",
      status: "resolved",
      sla: {
        deadline: pastDeadline,
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });

    await runSLACheck();

    const checked = await Complaint.findById(complaint._id);
    expect(checked?.sla.breached).toBe(false);
    expect(checked?.sla.escalationLevel).toBe(0);
  });

  it("should initialize periodic checker via startSLAChecker and return timer", () => {
    const intervalTimer = startSLAChecker(60000);
    expect(intervalTimer).toBeDefined();
    clearInterval(intervalTimer);
  });
});
