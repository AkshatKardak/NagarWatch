import fs from "fs";
import path from "path";
import request from "supertest";
import app from "../index";
import { Ward } from "../models/Ward";
import { Complaint } from "../models/Complaint";
import {
  WARD_HEALTH_INPUT_SPECS,
  generateWardHealthMethodologyMarkdown,
} from "../config/wardHealth.config";
import { clearWardHealthCache } from "../services/analytics/wardHealth.service";
import { setupMemoryDB, teardownMemoryDB, clearDB, createTestUser, createTestComplaint } from "./helpers/testDb";

describe("Ward Health Methodology & Arithmetic Breakdown API", () => {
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

  it("keeps docs/ward-health-methodology.md synchronized with server/src/config/wardHealth.config.ts", () => {
    const docPath = path.resolve(__dirname, "../../../docs/ward-health-methodology.md");
    expect(fs.existsSync(docPath)).toBe(true);

    const diskContent = fs.readFileSync(docPath, "utf8");
    const generatedContent = generateWardHealthMethodologyMarkdown(WARD_HEALTH_INPUT_SPECS);
    expect(diskContent).toBe(generatedContent);

    const weightSum = WARD_HEALTH_INPUT_SPECS.reduce((sum, s) => sum + s.weight, 0);
    expect(weightSum).toBeCloseTo(1.0, 5);
  });

  it("returns breakdown arithmetic {input, raw, normalised, weight, contribution} on every ward in /api/analytics/wards/health", async () => {
    const citizen = await createTestUser({ clerkId: "user_ward_health_test" });
    const ward = await Ward.create({
      name: "Ward A (Colaba)",
      city: "Mumbai",
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [72.81, 18.90],
            [72.84, 18.90],
            [72.84, 18.93],
            [72.81, 18.93],
            [72.81, 18.90],
          ],
        ],
      },
      isActive: true,
    });

    const now = Date.now();
    await createTestComplaint(citizen._id, {
      ward: ward._id,
      status: "resolved",
      priority: "medium",
      createdAt: new Date(now - 24 * 3600 * 1000),
      resolvedAt: new Date(now - 6 * 3600 * 1000),
      sla: {
        deadline: new Date(now + 24 * 3600 * 1000),
        breached: false,
        warningEmailSent: false,
        escalationLevel: 0,
        escalationLog: [],
      },
    });
    await createTestComplaint(citizen._id, {
      ward: ward._id,
      status: "pending",
      priority: "critical",
      sla: {
        deadline: new Date(now - 5 * 3600 * 1000),
        breached: true,
        warningEmailSent: true,
        escalationLevel: 1,
        escalationLog: [],
      },
    });

    const listRes = await request(app).get("/api/analytics/wards/health");
    expect(listRes.status).toBe(200);
    expect(listRes.body.success).toBe(true);
    expect(listRes.body.wards).toHaveLength(1);

    const wardResult = listRes.body.wards[0];
    expect(Array.isArray(wardResult.breakdown)).toBe(true);
    expect(wardResult.breakdown).toHaveLength(WARD_HEALTH_INPUT_SPECS.length);

    let contributionSum = 0;
    for (const item of wardResult.breakdown) {
      expect(typeof item.input).toBe("string");
      expect(typeof item.raw).toBe("number");
      expect(typeof item.normalised).toBe("number");
      expect(typeof item.weight).toBe("number");
      expect(typeof item.contribution).toBe("number");
      expect(item.contribution).toBeCloseTo(item.normalised * item.weight, 1);
      contributionSum += item.contribution;
    }

    expect(wardResult.healthScore).toBe(Math.max(10, Math.min(100, Math.round(contributionSum))));

    const singleRes = await request(app).get(`/api/analytics/wards/health/${ward._id.toString()}`);
    expect(singleRes.status).toBe(200);
    expect(singleRes.body.ward.breakdown).toEqual(wardResult.breakdown);
  });
});
