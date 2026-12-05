import { Complaint } from "../models/Complaint";
import { Ward } from "../models/Ward";
import { runDemoSeed } from "../seeds/demoComplaints.seed";
import { calculateAllWardsHealth, clearWardHealthCache } from "../services/analytics/wardHealth.service";
import { setupMemoryDB, teardownMemoryDB, clearDB } from "./helpers/testDb";

describe("Milestone 5: Demo Seed (200 complaints across 6 wards)", () => {
  beforeAll(async () => {
    await setupMemoryDB();
  });

  afterAll(async () => {
    await teardownMemoryDB();
  });

  beforeEach(async () => {
    clearWardHealthCache();
    await clearDB();
  });

  it("seeds 200 complaints across 6 wards including breached, paused, and photo-rejected reopened complaints", async () => {
    const summary = await runDemoSeed({ reset: true });

    expect(summary.wardsCount).toBe(6);
    expect(summary.complaintsCount).toBe(200);
    expect(summary.breachedCount).toBeGreaterThan(0);
    expect(summary.pausedCount).toBeGreaterThan(0);
    expect(summary.reopenedPhotoRejectedCount).toBeGreaterThan(0);
    expect(summary.resolvedCount).toBeGreaterThan(0);

    expect(await Ward.countDocuments()).toBe(6);
    expect(await Complaint.countDocuments()).toBe(200);
    expect(await Complaint.countDocuments({ "sla.breached": true })).toBe(summary.breachedCount);
    expect(await Complaint.countDocuments({ "sla.paused": true, status: "awaiting_citizen_verification" })).toBe(
      summary.pausedCount
    );
    expect(
      await Complaint.countDocuments({ status: "reopened", "verification.status": "REJECTED" })
    ).toBe(summary.reopenedPhotoRejectedCount);

    // Populates ward health scores cleanly for all 6 wards with breakdown arithmetic
    const healthScores = await calculateAllWardsHealth();
    expect(healthScores).toHaveLength(6);
    const totalAcrossWards = healthScores.reduce((acc, w) => acc + w.totalComplaints, 0);
    expect(totalAcrossWards).toBe(200);
    for (const w of healthScores) {
      expect(w.breakdown).toHaveLength(6);
      expect(w.healthScore).toBeGreaterThanOrEqual(10);
      expect(w.healthScore).toBeLessThanOrEqual(100);
    }
  });
});
