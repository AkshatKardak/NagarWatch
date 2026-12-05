import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import { Ward, type IWard } from "../models/Ward";
import { User, type IUser } from "../models/User";
import { Complaint, type ComplaintCategory, type ComplaintPriority, type ComplaintStatus } from "../models/Complaint";
import { Contractor } from "../models/Contractor";
import { seedCPWDContractors } from "./cpwdContractors.seed";
import { seedCPWDDebarredContractors } from "./cpwdDebarredContractors.seed";
import { getSLADeadline } from "../services/slaService";

export interface DemoWardSpec {
  name: string;
  city: string;
  centerLng: number;
  centerLat: number;
  boundary: { type: "Polygon"; coordinates: number[][][] };
  targetCount: number;
  profile: {
    resolvedRatio: number;
    verifiedResolvedRatio: number;
    breachedRatio: number;
    pausedRatio: number;
    reopenedPhotoRejectedRatio: number;
    inProgressRatio: number;
    criticalRatio: number;
    avgResolutionHours: number;
  };
}

export const DEMO_WARD_SPECS: DemoWardSpec[] = [
  {
    name: "Ward A (Colaba & Fort)",
    city: "Mumbai",
    centerLng: 72.8311,
    centerLat: 18.922,
    boundary: {
      type: "Polygon",
      coordinates: [[[72.81, 18.90], [72.85, 18.90], [72.85, 18.94], [72.81, 18.94], [72.81, 18.90]]],
    },
    targetCount: 34,
    profile: {
      resolvedRatio: 0.41,
      verifiedResolvedRatio: 0.35,
      breachedRatio: 0.09,
      pausedRatio: 0.09,
      reopenedPhotoRejectedRatio: 0.06,
      inProgressRatio: 0.06,
      criticalRatio: 0.06,
      avgResolutionHours: 18,
    },
  },
  {
    name: "Ward H/West (Bandra West)",
    city: "Mumbai",
    centerLng: 72.8362,
    centerLat: 19.0596,
    boundary: {
      type: "Polygon",
      coordinates: [[[72.815, 19.04], [72.855, 19.04], [72.855, 19.08], [72.815, 19.08], [72.815, 19.04]]],
    },
    targetCount: 34,
    profile: {
      resolvedRatio: 0.35,
      verifiedResolvedRatio: 0.32,
      breachedRatio: 0.15,
      pausedRatio: 0.12,
      reopenedPhotoRejectedRatio: 0.06,
      inProgressRatio: 0.09,
      criticalRatio: 0.09,
      avgResolutionHours: 28,
    },
  },
  {
    name: "Ward 4 (Kothrud)",
    city: "Pune",
    centerLng: 73.8077,
    centerLat: 18.5074,
    boundary: {
      type: "Polygon",
      coordinates: [[[73.785, 18.485], [73.825, 18.485], [73.825, 18.525], [73.785, 18.525], [73.785, 18.485]]],
    },
    targetCount: 32,
    profile: {
      resolvedRatio: 0.34,
      verifiedResolvedRatio: 0.31,
      breachedRatio: 0.16,
      pausedRatio: 0.09,
      reopenedPhotoRejectedRatio: 0.06,
      inProgressRatio: 0.13,
      criticalRatio: 0.06,
      avgResolutionHours: 24,
    },
  },
  {
    name: "Ward K/West (Andheri West)",
    city: "Mumbai",
    centerLng: 72.835,
    centerLat: 19.136,
    boundary: {
      type: "Polygon",
      coordinates: [[[72.81, 19.115], [72.86, 19.115], [72.86, 19.155], [72.81, 19.155], [72.81, 19.115]]],
    },
    targetCount: 34,
    profile: {
      resolvedRatio: 0.29,
      verifiedResolvedRatio: 0.24,
      breachedRatio: 0.26,
      pausedRatio: 0.12,
      reopenedPhotoRejectedRatio: 0.09,
      inProgressRatio: 0.15,
      criticalRatio: 0.12,
      avgResolutionHours: 40,
    },
  },
  {
    name: "Ward S (Bhandup & Powai)",
    city: "Mumbai",
    centerLng: 72.925,
    centerLat: 19.135,
    boundary: {
      type: "Polygon",
      coordinates: [[[72.895, 19.11], [72.95, 19.11], [72.95, 19.16], [72.895, 19.16], [72.895, 19.11]]],
    },
    targetCount: 33,
    profile: {
      resolvedRatio: 0.24,
      verifiedResolvedRatio: 0.18,
      breachedRatio: 0.36,
      pausedRatio: 0.12,
      reopenedPhotoRejectedRatio: 0.12,
      inProgressRatio: 0.15,
      criticalRatio: 0.15,
      avgResolutionHours: 54,
    },
  },
  {
    name: "Ward M/East (Govandi & Mankhurd)",
    city: "Mumbai",
    centerLng: 72.92,
    centerLat: 19.055,
    boundary: {
      type: "Polygon",
      coordinates: [[[72.90, 19.035], [72.945, 19.035], [72.945, 19.075], [72.90, 19.075], [72.90, 19.035]]],
    },
    targetCount: 33,
    profile: {
      resolvedRatio: 0.15,
      verifiedResolvedRatio: 0.12,
      breachedRatio: 0.52,
      pausedRatio: 0.09,
      reopenedPhotoRejectedRatio: 0.15,
      inProgressRatio: 0.18,
      criticalRatio: 0.18,
      avgResolutionHours: 68,
    },
  },
];

const CATEGORIES: ComplaintCategory[] = [
  "pothole",
  "garbage",
  "water",
  "streetlight",
  "road",
  "drainage",
  "other",
];

const ISSUE_TEMPLATES: Record<ComplaintCategory, { titles: string[]; descs: string[] }> = {
  pothole: {
    titles: [
      "Deep traffic-blocking pothole near main junction",
      "Dangerous road crater causing two-wheeler skids",
      "Sunken asphalt patch around utility manhole",
    ],
    descs: [
      "Exposed gravel and 8-inch depression spanning left lane near bus stop.",
      "Filled with stagnant water and difficult to spot after sunset.",
    ],
  },
  garbage: {
    titles: [
      "Overflowing municipal compactor bin",
      "Uncollected wet waste heap outside market lane",
      "Dead-end alley dumping spot causing foul odor",
    ],
    descs: [
      "Solid waste uncollected for 3 days attracting stray animals and flies.",
      "Garbage spilling onto pedestrian footpath near school entrance.",
    ],
  },
  water: {
    titles: [
      "Main distribution pipeline leakage flooding road",
      "Low pressure & turbid drinking water supply",
      "Broken valve chamber wasting treated water",
    ],
    descs: [
      "Clean water continuously flowing onto tarmac from rusted joint.",
      "Residents receiving discolored supply since morning peak hours.",
    ],
  },
  streetlight: {
    titles: [
      "Stretch of 5 LED streetlights non-functional",
      "Tilted pole with exposed junction box wiring",
      "Dark pedestrian crossing near station footbridge",
    ],
    descs: [
      "Entire block plunges into darkness after 7 PM creating commuter safety risk.",
      "Feeder pillar trip unresolved for multiple nights.",
    ],
  },
  road: {
    titles: [
      "Damaged footpath paving blocks near dispensary",
      "Broken storm grate & recessed carriageway strip",
      "Eroded shoulder edge along arterial avenue",
    ],
    descs: [
      "Loose interlock pavers causing elderly pedestrians to trip.",
      "Unfinished trench cut left un-reinstated after utility work.",
    ],
  },
  drainage: {
    titles: [
      "Choked stormwater drain overflowing onto lane",
      "Missing cast-iron drain cover near bus bay",
      "Sewage backflow in residential bye-lane",
    ],
    descs: [
      "Silt buildup blocking runoff causing ankle-deep waterlogging.",
      "Open drain hazard without barricading near commercial shops.",
    ],
  },
  other: {
    titles: [
      "Fallen dead tree branch obstructing traffic lane",
      "Damaged public park boundary railing",
      "Defaced direction signboard at signal",
    ],
    descs: [
      "Obstruction narrowing carriageway during peak office hours.",
      "Requires ward maintenance inspection and clearance.",
    ],
  },
};

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface DemoSeedSummary {
  wardsCount: number;
  complaintsCount: number;
  breachedCount: number;
  pausedCount: number;
  reopenedPhotoRejectedCount: number;
  resolvedCount: number;
}

export async function runDemoSeed(options: { reset?: boolean } = {}): Promise<DemoSeedSummary> {
  const { reset = true } = options;

  if (reset) {
    await Promise.all([
      Complaint.deleteMany({}),
      Ward.deleteMany({}),
      User.deleteMany({ clerkId: /^demo_/ }),
    ]);
  }

  // Ensure CPWD contractors exist for realistic assignments
  const existingContractors = await Contractor.countDocuments();
  if (existingContractors === 0) {
    await seedCPWDContractors().catch(() => {});
    await seedCPWDDebarredContractors().catch(() => {});
  }
  const contractors = await Contractor.find({ isActive: true }).limit(12).lean();

  // Create demo users (citizens, ward authorities, admin)
  const demoCitizen = await User.findOneAndUpdate(
    { clerkId: "demo_citizen_aarav" },
    {
      clerkId: "demo_citizen_aarav",
      name: "Aarav Deshmukh",
      email: "aarav.citizen@nagarwatch.demo",
      role: "citizen",
    },
    { upsert: true, new: true }
  );

  const demoOfficer = await User.findOneAndUpdate(
    { clerkId: "demo_authority_ward_officer" },
    {
      clerkId: "demo_authority_ward_officer",
      name: "Meera Sawant (Ward Officer)",
      email: "officer.ward@nagarwatch.demo",
      role: "authority",
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { clerkId: "demo_admin_commissioner" },
    {
      clerkId: "demo_admin_commissioner",
      name: "Municipal Commissioner Demo",
      email: "commissioner@nagarwatch.demo",
      role: "admin",
    },
    { upsert: true, new: true }
  );

  const wards: IWard[] = [];
  for (const spec of DEMO_WARD_SPECS) {
    const ward = await Ward.create({
      name: spec.name,
      city: spec.city,
      boundary: spec.boundary,
      assignedAuthorities: [demoOfficer._id],
      isActive: true,
    });
    wards.push(ward);
  }

  const rng = createRng(20261205);
  const nowMs = Date.now();
  const docsToInsert: Record<string, unknown>[] = [];

  let breachedCount = 0;
  let pausedCount = 0;
  let reopenedPhotoRejectedCount = 0;
  let resolvedCount = 0;

  for (let wIdx = 0; wIdx < DEMO_WARD_SPECS.length; wIdx++) {
    const spec = DEMO_WARD_SPECS[wIdx]!;
    const ward = wards[wIdx]!;
    const n = spec.targetCount;

    const numVerifiedResolved = Math.round(n * spec.profile.verifiedResolvedRatio);
    const numResolved = Math.round(n * spec.profile.resolvedRatio);
    const numPaused = Math.round(n * spec.profile.pausedRatio);
    const numReopened = Math.round(n * spec.profile.reopenedPhotoRejectedRatio);
    const numInProgress = Math.round(n * spec.profile.inProgressRatio);

    for (let i = 0; i < n; i++) {
      const category = CATEGORIES[(wIdx * 3 + i) % CATEGORIES.length]!;
      const tpl = ISSUE_TEMPLATES[category];
      const title = tpl.titles[i % tpl.titles.length]!;
      const description = tpl.descs[i % tpl.descs.length]!;

      // Offset coordinates strictly inside the ward bounding box
      const lng = Number((spec.centerLng + (rng() - 0.5) * 0.018).toFixed(5));
      const lat = Number((spec.centerLat + (rng() - 0.5) * 0.018).toFixed(5));

      let status: ComplaintStatus = "pending";
      if (i < numVerifiedResolved) status = "verified_resolved";
      else if (i < numVerifiedResolved + numResolved) status = "resolved";
      else if (i < numVerifiedResolved + numResolved + numPaused) status = "awaiting_citizen_verification";
      else if (i < numVerifiedResolved + numResolved + numPaused + numReopened) status = "reopened";
      else if (i < numVerifiedResolved + numResolved + numPaused + numReopened + numInProgress) status = "in_progress";

      const isBreached =
        status !== "awaiting_citizen_verification" &&
        i % Math.max(2, Math.round(1 / Math.max(0.05, spec.profile.breachedRatio))) === 0;

      const isCritical = rng() < spec.profile.criticalRatio;
      const priority: ComplaintPriority = isCritical
        ? "critical"
        : status === "reopened" || isBreached
        ? "high"
        : rng() > 0.5
        ? "medium"
        : "low";
      const priorityScore =
        priority === "critical" ? 90 : priority === "high" ? 70 : priority === "medium" ? 45 : 20;

      // Spread ages from 1 to 45 days ago (including RTI-eligible >30d open cases)
      const ageDays =
        status === "pending" && i % 4 === 0
          ? 32 + Math.floor(rng() * 13)
          : 2 + Math.floor(rng() * 26);
      const createdAt = new Date(nowMs - ageDays * 24 * 3600 * 1000);
      const baseDeadline = getSLADeadline(category, createdAt);

      const contractor =
        contractors.length > 0 ? contractors[(wIdx + i) % contractors.length]?._id : undefined;

      let resolvedAt: Date | undefined;
      let deadline = baseDeadline;
      let breachedFlag = false;
      let escalationLevel = 0;
      const escalationLog: { level: number; escalatedAt: Date; reason: string }[] = [];
      let paused = false;
      let pausedAt: Date | undefined;
      let pausedRemainingMs: number | undefined;
      let totalPausedMs = 0;

      let resolutionProof: Record<string, unknown> | undefined;
      let verification: Record<string, unknown> = { status: "PENDING" };
      const resolutionAttempts: Record<string, unknown>[] = [];
      let afterImage: string | undefined;

      const beforeImage = `https://placehold.co/600x400?text=${encodeURIComponent(category + " before")}`;

      if (status === "resolved" || status === "verified_resolved") {
        resolvedCount++;
        const turnHours = Math.max(4, Math.round(spec.profile.avgResolutionHours * (0.65 + rng() * 0.7)));
        resolvedAt = new Date(Math.min(nowMs - 3600 * 1000, createdAt.getTime() + turnHours * 3600 * 1000));
        if (isBreached || resolvedAt.getTime() > baseDeadline.getTime()) {
          deadline = new Date(resolvedAt.getTime() - 4 * 3600 * 1000);
          breachedFlag = true;
          escalationLevel = 1;
          escalationLog.push({
            level: 1,
            escalatedAt: new Date(deadline.getTime() + 1000),
            reason: "SLA deadline breached - auto-escalated",
          });
          breachedCount++;
        } else {
          deadline = new Date(resolvedAt.getTime() + 12 * 3600 * 1000);
        }

        if (status === "verified_resolved") {
          afterImage = `https://placehold.co/600x400?text=${encodeURIComponent(category + " verified")}`;
          resolutionProof = {
            beforeImage,
            afterImage,
            uploadedAt: new Date(resolvedAt.getTime() - 2 * 3600 * 1000),
            uploadedBy: demoOfficer._id,
          };
          verification = {
            status: "VERIFIED",
            verifiedBy: demoCitizen._id,
            verifiedAt: resolvedAt,
          };
          resolutionAttempts.push({
            attemptNumber: 1,
            afterImage,
            uploadedBy: demoOfficer._id,
            uploadedAt: new Date(resolvedAt.getTime() - 2 * 3600 * 1000),
            verificationStatus: "VERIFIED",
          });
        }
      } else if (status === "awaiting_citizen_verification") {
        pausedCount++;
        paused = true;
        pausedAt = new Date(nowMs - 14 * 3600 * 1000);
        pausedRemainingMs = 18 * 3600 * 1000;
        deadline = new Date(nowMs + 4 * 3600 * 1000);
        afterImage = `https://placehold.co/600x400?text=${encodeURIComponent(category + " awaiting proof")}`;
        resolutionProof = {
          beforeImage,
          afterImage,
          uploadedAt: pausedAt,
          uploadedBy: demoOfficer._id,
        };
        resolutionAttempts.push({
          attemptNumber: 1,
          afterImage,
          uploadedBy: demoOfficer._id,
          uploadedAt: pausedAt,
          verificationStatus: "PENDING",
        });
      } else if (status === "reopened") {
        reopenedPhotoRejectedCount++;
        totalPausedMs = 16 * 3600 * 1000;
        deadline = isBreached
          ? new Date(nowMs - 6 * 3600 * 1000)
          : new Date(nowMs + 20 * 3600 * 1000);
        if (isBreached) {
          breachedFlag = true;
          escalationLevel = 1;
          escalationLog.push({
            level: 1,
            escalatedAt: new Date(nowMs - 5 * 3600 * 1000),
            reason: "SLA deadline breached - auto-escalated",
          });
          breachedCount++;
        }
        afterImage = `https://placehold.co/600x400?text=${encodeURIComponent(category + " rejected proof")}`;
        resolutionProof = {
          beforeImage,
          afterImage,
          uploadedAt: new Date(nowMs - 24 * 3600 * 1000),
          uploadedBy: demoOfficer._id,
        };
        verification = {
          status: "REJECTED",
          verifiedBy: demoCitizen._id,
          verifiedAt: new Date(nowMs - 8 * 3600 * 1000),
          rejectionReason: "Uploaded photo shows adjacent block; original defect persists",
        };
        resolutionAttempts.push({
          attemptNumber: 1,
          afterImage,
          uploadedBy: demoOfficer._id,
          uploadedAt: new Date(nowMs - 24 * 3600 * 1000),
          verificationStatus: "REJECTED",
        });
      } else {
        // pending or in_progress
        if (isBreached) {
          deadline = new Date(nowMs - (3 + Math.floor(rng() * 48)) * 3600 * 1000);
          breachedFlag = true;
          escalationLevel = ageDays > 15 ? 2 : 1;
          escalationLog.push({
            level: 1,
            escalatedAt: new Date(deadline.getTime() + 1000),
            reason: "SLA deadline breached - auto-escalated",
          });
          if (escalationLevel === 2) {
            escalationLog.push({
              level: 2,
              escalatedAt: new Date(deadline.getTime() + 12 * 3600 * 1000),
              reason: "SLA deadline breached - auto-escalated",
            });
          }
          breachedCount++;
        } else {
          deadline = new Date(nowMs + (12 + Math.floor(rng() * 36)) * 3600 * 1000);
        }
      }

      docsToInsert.push({
        title: `${title} — ${spec.name.split(" ")[0]} #${wIdx + 1}-${i + 1}`,
        description,
        category,
        status,
        priority,
        priorityScore,
        location: {
          type: "Point",
          coordinates: [lng, lat],
          address: `Plot ${10 + i}, Main Sector, ${spec.name}, ${spec.city}`,
        },
        images: { before: beforeImage, after: afterImage },
        submittedBy: demoCitizen._id,
        assignedTo: status !== "pending" ? demoOfficer._id : undefined,
        assignedContractor: contractor,
        ward: ward._id,
        upvotes: [],
        upvoteCount: Math.floor(rng() * 14),
        sla: {
          deadline,
          breached: breachedFlag,
          warningEmailSent: breachedFlag,
          escalationLevel,
          escalationLog,
          paused,
          pausedAt,
          pausedRemainingMs,
          totalPausedMs,
        },
        statusHistory: [
          {
            status,
            updatedBy: demoOfficer._id,
            updatedAt: new Date(nowMs - 3600 * 1000),
            note: `Demo lifecycle state: ${status}`,
          },
        ],
        resolutionProof,
        verification,
        resolutionAttempts,
        resolvedAt,
        createdAt,
        updatedAt: resolvedAt || new Date(nowMs - 3600 * 1000),
      });
    }
  }

  // insertMany with timestamps: false preserves our realistic createdAt / updatedAt history
  await Complaint.insertMany(docsToInsert, { timestamps: false } as any);

  const summary: DemoSeedSummary = {
    wardsCount: wards.length,
    complaintsCount: docsToInsert.length,
    breachedCount,
    pausedCount,
    reopenedPhotoRejectedCount,
    resolvedCount,
  };

  console.log(
    `✅ [Demo Seed Complete] Wards: ${summary.wardsCount}, Complaints: ${summary.complaintsCount}, Breached: ${summary.breachedCount}, Paused: ${summary.pausedCount}, Reopened (photo rejected): ${summary.reopenedPhotoRejectedCount}, Resolved: ${summary.resolvedCount}`
  );

  return summary;
}

export async function seedFromCli(): Promise<void> {
  dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
  dotenv.config({ path: path.resolve(__dirname, "../../.env") });
  dotenv.config({ path: path.resolve(__dirname, "../../.env.local"), override: true });

  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/nagarwatch";
  console.log(`Connecting to MongoDB at ${mongoUri.replace(/:\/\/[^@]+@/, "://***:***@")}...`);
  await mongoose.connect(mongoUri);
  try {
    await runDemoSeed({ reset: true });
  } finally {
    await mongoose.disconnect();
  }
}
