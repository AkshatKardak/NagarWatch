import fs from "fs";
import path from "path";
import request from "supertest";
import app from "../index";
import { Complaint } from "../models/Complaint";
import { Ward } from "../models/Ward";
import {
  FORM_A_MANDATORY_FIELDS,
  renderMaharashtraFormA,
  validateFormAInput,
  validateRenderedFormAPetition,
  RTIValidationError,
  type MaharashtraFormAInput,
} from "../services/rti/rtiTemplate.service";
import { setupMemoryDB, teardownMemoryDB, clearDB, createTestUser, createTestComplaint } from "./helpers/testDb";

describe("Flow 5: RTI Draft Generation & Maharashtra Form 'A' Template Validation", () => {
  beforeAll(async () => {
    await setupMemoryDB();
  });

  afterAll(async () => {
    await teardownMemoryDB();
  });

  beforeEach(async () => {
    await clearDB();
  });

  it("validates every mandatory Maharashtra Form 'A' field and fails loudly when any single field is missing or blank", () => {
    const validPayload: MaharashtraFormAInput = {
      complaintId: "67a000000000000000000101",
      publicAuthority: "Brihanmumbai Municipal Corporation — Ward A (Colaba & Fort)",
      applicantName: "Smt. Sunita Patil",
      applicantAddress: "B-404, Shanti Nagar, Colaba, Mumbai 400005",
      applicantPhone: "+91-9876543210",
      subjectMatter: "Unresolved contaminated drinking water pipeline in Ward A",
      informationPeriod: "2026-10-15 to 2026-12-05 (51 days pending)",
      informationDescription: "Daily progress report, inspection notes, and officer reasons for delay.",
      deliveryMode: "By Registered Post & Electronic Copy via NagarWatch",
      feeDetails: "Rs. 10/- Court Fee Stamp enclosed under Rule 3(1)",
      isBpl: false,
      place: "Mumbai",
      applicationDate: "2026-12-05",
      daysPending: 51,
    };

    const rendered = renderMaharashtraFormA(validPayload);
    expect(rendered.schemaValid).toBe(true);
    expect(rendered.formCode).toContain("Form 'A'");
    expect(() => validateRenderedFormAPetition(rendered.letter, validPayload)).not.toThrow();

    // Every mandatory field missing -> must throw RTIValidationError naming that exact field
    for (const field of FORM_A_MANDATORY_FIELDS) {
      const missingPayload = { ...validPayload };
      delete (missingPayload as Record<string, unknown>)[field];

      let caught: unknown;
      try {
        validateFormAInput(missingPayload);
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeInstanceOf(RTIValidationError);
      expect((caught as RTIValidationError).missingFields).toContain(field);
      expect((caught as RTIValidationError).message).toContain(field);

      // Whitespace-only must also fail loudly
      const blankPayload = { ...validPayload, [field]: "   " };
      expect(() => renderMaharashtraFormA(blankPayload)).toThrow(RTIValidationError);
    }

    // Schema check on rendered petition must fail loudly if a legal section or value is stripped
    const tamperedNoSection19 = rendered.letter.replace("Section 19(1)", "[REMOVED]");
    expect(() => validateRenderedFormAPetition(tamperedNoSection19, validPayload)).toThrow(
      RTIValidationError
    );

    const tamperedNoApplicantName = rendered.letter.replaceAll(validPayload.applicantName, "[REDACTED]");
    expect(() => validateRenderedFormAPetition(tamperedNoApplicantName, validPayload)).toThrow(
      RTIValidationError
    );
  });

  it("should reject RTI draft generation when unauthenticated", async () => {
    const res = await request(app)
      .post("/api/v1/ai/rti")
      .set("x-test-clerk-id", "none")
      .send({
        complaintId: "507f1f77bcf86cd799439011",
        applicantName: "Ramesh Sharma",
        applicantAddress: "Plot 42, Civil Lines",
      });

    expect(res.status).toBe(401);
  });

  it("should reject RTI generation when required applicant fields are missing or blank", async () => {
    const user = await createTestUser({ clerkId: "user_rti_validator" });

    // Missing applicantAddress
    const res = await request(app)
      .post("/api/v1/ai/rti")
      .set("x-test-clerk-id", user.clerkId)
      .send({
        complaintId: "507f1f77bcf86cd799439011",
        applicantName: "Ramesh Sharma",
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("required");

    // Blank applicantName
    const blankRes = await request(app)
      .post("/api/v1/ai/rti")
      .set("x-test-clerk-id", user.clerkId)
      .send({
        complaintId: "507f1f77bcf86cd799439011",
        applicantName: "   ",
        applicantAddress: "Plot 42, Civil Lines",
      });

    expect(blankRes.status).toBe(400);
    expect(blankRes.body.success).toBe(false);
  });

  it("should return 404 when referenced complaint does not exist", async () => {
    const user = await createTestUser({ clerkId: "user_rti_notfound" });

    const nonExistentId = "507f1f77bcf86cd799439011";
    const res = await request(app)
      .post("/api/v1/ai/rti")
      .set("x-test-clerk-id", user.clerkId)
      .send({
        complaintId: nonExistentId,
        applicantName: "Ramesh Sharma",
        applicantAddress: "Plot 42, Civil Lines",
      });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("Complaint not found");
  });

  it("should generate validated Form 'A' RTI draft for complaint > 30 days and write worked example to docs/", async () => {
    const citizen = await createTestUser({ clerkId: "user_rti_applicant" });
    const ward = await Ward.create({
      name: "Ward A (Colaba & Fort)",
      city: "Mumbai",
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [72.81, 18.9],
            [72.84, 18.9],
            [72.84, 18.93],
            [72.81, 18.93],
            [72.81, 18.9],
          ],
        ],
      },
      isActive: true,
    });

    const fortyFiveDaysAgo = new Date(Date.now() - 45 * 24 * 3600 * 1000);
    const complaint = await createTestComplaint(citizen._id, {
      title: "Contaminated drinking water pipeline in Ward A",
      description: "Tap water has severe yellow discoloration and foul sewage odor for over a month",
      category: "water",
      status: "pending",
      ward: ward._id,
      location: {
        type: "Point",
        coordinates: [72.8258, 18.9218],
        address: "Shahid Bhagat Singh Road, Colaba, Mumbai 400005",
      },
      createdAt: fortyFiveDaysAgo,
    });

    await Complaint.findByIdAndUpdate(complaint._id, { createdAt: fortyFiveDaysAgo });

    const res = await request(app)
      .post("/api/v1/ai/rti")
      .set("x-test-clerk-id", citizen.clerkId)
      .send({
        complaintId: complaint._id.toString(),
        applicantName: "Smt. Sunita Patil",
        applicantAddress: "B-404, Shanti Nagar, Colaba, Mumbai 400005",
        applicantPhone: "+91-9876543210",
        place: "Mumbai",
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.schemaValid).toBe(true);
    expect(res.body.formCode).toContain("Form 'A'");
    expect(res.body.daysPending).toBeGreaterThanOrEqual(44);

    const letter: string = res.body.letter;
    expect(letter).toBeDefined();

    // Schema validation on API output
    expect(() => validateRenderedFormAPetition(letter, res.body.structuredPetition)).not.toThrow();

    // Ship worked example in docs/ generated directly by this test
    const examplePath = path.resolve(__dirname, "../../../docs/rti-worked-example.md");
    const docBody = [
      "# Worked RTI Application Example (Test-Generated)",
      "",
      `Generated automatically by \`server/src/__tests__/rtiGeneration.test.ts\` using the **${res.body.formCode}** schema validator.`,
      "",
      "## Verified Petition Text",
      "",
      "```text",
      letter,
      "```",
      "",
      "## Validated Schema Payload",
      "",
      "```json",
      JSON.stringify(res.body.structuredPetition, null, 2),
      "```",
      "",
    ].join("\n");

    fs.mkdirSync(path.dirname(examplePath), { recursive: true });
    fs.writeFileSync(examplePath, docBody, "utf8");
    expect(fs.existsSync(examplePath)).toBe(true);
  });

  it("should correctly compute daysPending dynamically and support /api/ai/rti & /ai/rti routes", async () => {
    const citizen = await createTestUser({ clerkId: "user_rti_days" });

    const thirtyTwoDaysAgo = new Date(Date.now() - 32 * 24 * 3600 * 1000);
    const complaint = await createTestComplaint(citizen._id, {
      title: "Broken storm water drain overflow",
      category: "drainage",
      createdAt: thirtyTwoDaysAgo,
    });
    await Complaint.findByIdAndUpdate(complaint._id, { createdAt: thirtyTwoDaysAgo });

    const res = await request(app)
      .post("/api/ai/rti")
      .set("x-test-clerk-id", citizen.clerkId)
      .send({
        complaintId: complaint._id.toString(),
        applicantName: "Anil Kulkarni",
        applicantAddress: "Shivaji Nagar, Pune 411005",
      });

    expect(res.status).toBe(200);
    expect(res.body.daysPending).toBeGreaterThanOrEqual(31);
    expect(res.body.daysPending).toBeLessThanOrEqual(33);

    const aliasRes = await request(app)
      .post("/ai/rti")
      .set("x-test-clerk-id", citizen.clerkId)
      .send({
        complaintId: complaint._id.toString(),
        applicantName: "Pooja Deshmukh",
        applicantAddress: "Link Road, Ward 4, Pune",
      });

    expect(aliasRes.status).toBe(200);
    expect(aliasRes.body.success).toBe(true);
    expect(aliasRes.body.letter).toContain("Section 6(1)");
    expect(aliasRes.body.schemaValid).toBe(true);
  });
});
