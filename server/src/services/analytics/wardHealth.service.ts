import { Types } from "mongoose";
import Ward from "../../models/Ward";
import Complaint from "../../models/Complaint";
import { redis } from "../../config/redis";
import {
  DEFAULT_WARD_HEALTH_CONFIG,
  computeWardHealthFromMetrics,
  type WardHealthBreakdownItem,
  type WardHealthConfig,
  type WardHealthScoreComputation,
  type WardHealthWeights,
  type WardRawMetrics,
} from "../../config/wardHealth.config";

export {
  DEFAULT_WARD_HEALTH_CONFIG,
  computeWardHealthFromMetrics,
  type WardHealthBreakdownItem,
  type WardHealthConfig,
  type WardHealthScoreComputation,
  type WardHealthWeights,
  type WardRawMetrics,
};

export interface WardHealthBreakdown {
  wardId: string;
  wardName: string;
  city: string;
  healthScore: number;
  resolutionRate: number;
  slaCompliance: number;
  averageResolutionHours: number;
  totalComplaints: number;
  pendingComplaints: number;
  criticalComplaints: number;
  reopenedComplaints: number;
  topCategories: { category: string; count: number }[];
  breakdown: WardHealthBreakdownItem[];
  explanation: {
    positives: string[];
    needsAttention: string[];
  };
}

const memoryCache = new Map<string, { exp: number; data: any }>();

export function clearWardHealthCache(): void {
  memoryCache.clear();
}

export async function calculateAllWardsHealth(
  config: WardHealthConfig = DEFAULT_WARD_HEALTH_CONFIG
): Promise<WardHealthBreakdown[]> {
  const isDefaultConfig = config === DEFAULT_WARD_HEALTH_CONFIG;
  const cacheKey = "analytics:wards:health:all";

  if (isDefaultConfig) {
    try {
      if (redis && redis.isConnected) {
        const cached = await redis.get<WardHealthBreakdown[]>(cacheKey);
        if (cached) return cached;
      } else {
        const mem = memoryCache.get(cacheKey);
        if (mem && mem.exp > Date.now()) return mem.data;
      }
    } catch {}
  }

  const wards = await Ward.find({ isActive: true }).lean();
  const results: WardHealthBreakdown[] = [];

  for (const ward of wards) {
    const wardBreakdown = await calculateSingleWardHealth(ward._id.toString(), config, ward);
    results.push(wardBreakdown);
  }

  // Sort by healthScore descending
  results.sort((a, b) => b.healthScore - a.healthScore);

  if (isDefaultConfig) {
    try {
      if (redis && redis.isConnected) {
        await redis.set(cacheKey, results, { ex: 300 });
      } else {
        memoryCache.set(cacheKey, { exp: Date.now() + 300_000, data: results });
      }
    } catch {}
  }

  return results;
}

export async function calculateSingleWardHealth(
  wardId: string,
  config: WardHealthConfig = DEFAULT_WARD_HEALTH_CONFIG,
  preloadedWard?: any
): Promise<WardHealthBreakdown> {
  const isDefaultConfig = config === DEFAULT_WARD_HEALTH_CONFIG;
  const cacheKey = `analytics:ward:health:${wardId}`;

  if (isDefaultConfig && !preloadedWard) {
    try {
      if (redis && redis.isConnected) {
        const cached = await redis.get<WardHealthBreakdown>(cacheKey);
        if (cached) return cached;
      }
    } catch {}
  }

  const ward = preloadedWard || (await Ward.findById(wardId).lean());
  const wardName = ward?.name || `Ward ${wardId.slice(-4)}`;
  const city = ward?.city || "Mumbai";

  const matchStage: any = { ward: new Types.ObjectId(wardId) };

  // Aggregate metrics for this ward from actual MongoDB complaints
  const [
    totalComplaints,
    resolvedComplaints,
    pendingComplaints,
    slaBreachedComplaints,
    criticalComplaints,
    reopenedComplaints,
    resolvedDocs,
    categoryBreakdown,
  ] = await Promise.all([
    Complaint.countDocuments(matchStage),
    Complaint.countDocuments({
      ...matchStage,
      status: { $in: ["resolved", "verified_resolved"] },
    }),
    Complaint.countDocuments({
      ...matchStage,
      status: { $in: ["pending", "resolution_submitted", "awaiting_citizen_verification"] },
    }),
    Complaint.countDocuments({ ...matchStage, "sla.breached": true }),
    Complaint.countDocuments({ ...matchStage, priority: "critical" }),
    Complaint.countDocuments({ ...matchStage, status: "reopened" }),
    Complaint.find({
      ...matchStage,
      status: { $in: ["resolved", "verified_resolved"] },
      resolvedAt: { $exists: true },
    })
      .select("createdAt resolvedAt")
      .limit(100)
      .lean(),
    Complaint.aggregate([
      { $match: matchStage },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 3 },
    ]),
  ]);

  let averageResolutionHours = 24;
  if (resolvedDocs.length > 0) {
    const totalHours = resolvedDocs.reduce((acc, doc) => {
      if (doc.resolvedAt && doc.createdAt) {
        const diffMs = new Date(doc.resolvedAt).getTime() - new Date(doc.createdAt).getTime();
        return acc + Math.max(1, diffMs / (1000 * 60 * 60));
      }
      return acc + 24;
    }, 0);
    averageResolutionHours = totalHours / resolvedDocs.length;
  }

  const computed = computeWardHealthFromMetrics(
    {
      totalComplaints,
      resolvedComplaints,
      pendingComplaints,
      slaBreachedComplaints,
      criticalComplaints,
      reopenedComplaints,
      averageResolutionHours,
    },
    config
  );

  // "Why this score?" Explanation Logic
  const positives: string[] = [];
  const needsAttention: string[] = [];

  if (computed.resolutionRate >= 75)
    positives.push(`Strong Resolution Rate: ${computed.resolutionRate}% of issues resolved`);
  else needsAttention.push(`Low Resolution Rate: Only ${computed.resolutionRate}% resolved`);

  if (computed.slaCompliance >= 80)
    positives.push(`High SLA Compliance: ${computed.slaCompliance}% completed within charter deadline`);
  else
    needsAttention.push(
      `SLA Breaches: ${slaBreachedComplaints} overdue complaints (${computed.slaCompliance}% compliance)`
    );

  if (computed.averageResolutionHours <= 36)
    positives.push(`Rapid Response: Average turnaround of ${computed.averageResolutionHours} hours`);
  else
    needsAttention.push(
      `Slow Turnaround: Average resolution takes ${computed.averageResolutionHours} hours`
    );

  if (pendingComplaints > 15)
    needsAttention.push(`Backlog Pressure: ${pendingComplaints} pending grievances awaiting triage`);
  if (criticalComplaints > 0)
    needsAttention.push(`Hazard Alerts: ${criticalComplaints} critical priority issues open`);
  if (reopenedComplaints > 0)
    needsAttention.push(`Quality Verification: ${reopenedComplaints} complaints reopened by citizens`);

  if (positives.length === 0)
    positives.push("Baseline civic monitoring active across all ward zones.");

  const topCategories = categoryBreakdown.map((c) => ({
    category: c._id || "Other",
    count: c.count,
  }));

  const result: WardHealthBreakdown = {
    wardId,
    wardName,
    city,
    healthScore: computed.healthScore,
    resolutionRate: computed.resolutionRate,
    slaCompliance: computed.slaCompliance,
    averageResolutionHours: computed.averageResolutionHours,
    totalComplaints,
    pendingComplaints,
    criticalComplaints,
    reopenedComplaints,
    topCategories,
    breakdown: computed.breakdown,
    explanation: {
      positives,
      needsAttention,
    },
  };

  if (isDefaultConfig) {
    try {
      if (redis && redis.isConnected) {
        await redis.set(cacheKey, result, { ex: 300 });
      }
    } catch {}
  }

  return result;
}
