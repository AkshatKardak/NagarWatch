export interface WardHealthInputSpec {
  key:
    | "resolutionRate"
    | "slaCompliance"
    | "resolutionSpeed"
    | "lowPendingRatio"
    | "lowReopeningRatio"
    | "lowCriticalRatio";
  input: string;
  unit: string;
  source: string;
  normalisation: string;
  weight: number;
  rationale: string;
}

export const WARD_HEALTH_INPUT_SPECS: readonly WardHealthInputSpec[] = [
  {
    key: "resolutionRate",
    input: "Resolution Rate",
    unit: "%",
    source: "Complaint.countDocuments({ ward, status: { $in: ['resolved', 'verified_resolved'] } }) / totalComplaints",
    normalisation: "total > 0 ? round((resolved / total) * 100) : 100, clamped [0, 100]",
    weight: 0.3,
    rationale: "Primary municipal accountability outcome measuring share of reported civic issues closed.",
  },
  {
    key: "slaCompliance",
    input: "SLA Compliance",
    unit: "%",
    source: "Complaint.countDocuments({ ward, 'sla.breached': true }) / totalComplaints",
    normalisation: "total > 0 ? max(0, round(((total - breached) / total) * 100)) : 100",
    weight: 0.25,
    rationale: "Enforces statutory Citizens Charter deadlines and deters stalled repair queues.",
  },
  {
    key: "resolutionSpeed",
    input: "Resolution Speed",
    unit: "hours (mean)",
    source: "mean(resolvedAt - createdAt) across up to 100 resolved complaints in ward (default 24h when n=0)",
    normalisation: "max(10, min(100, round(100 - (avgHours / 72) * 40)))",
    weight: 0.15,
    rationale: "Benchmarks mean turnaround against a 72h target while clamping extreme tail delays at 10.",
  },
  {
    key: "lowPendingRatio",
    input: "Backlog Control (Low Pending Ratio)",
    unit: "%",
    source: "Complaint.countDocuments({ ward, status: { $in: ['pending', 'resolution_submitted', 'awaiting_citizen_verification'] } }) / totalComplaints",
    normalisation: "total > 0 ? max(0, round(100 - (pending / total) * 100)) : 100",
    weight: 0.15,
    rationale: "Penalises unresolved intake backlog waiting in triage or verification queues.",
  },
  {
    key: "lowReopeningRatio",
    input: "Repair Quality (Low Reopening Ratio)",
    unit: "%",
    source: "Complaint.countDocuments({ ward, status: 'reopened' }) / totalComplaints",
    normalisation: "total > 0 ? max(0, round(100 - (reopened / total) * 100 * 5)) : 100",
    weight: 0.1,
    rationale: "Applies a 5x penalty multiplier to deter superficial or false closures rejected by citizens.",
  },
  {
    key: "lowCriticalRatio",
    input: "Hazard Load (Low Critical Ratio)",
    unit: "%",
    source: "Complaint.countDocuments({ ward, priority: 'critical' }) / totalComplaints",
    normalisation: "total > 0 ? max(0, round(100 - (critical / total) * 100 * 2)) : 100",
    weight: 0.05,
    rationale: "Applies a 2x penalty for high-severity public safety hazards without dominating routine volume.",
  },
] as const;

export interface WardHealthWeights {
  resolutionRate: number;
  slaCompliance: number;
  resolutionSpeed: number;
  lowPendingRatio: number;
  lowReopeningRatio: number;
  lowCriticalRatio: number;
}

export interface WardHealthConfig {
  weights: WardHealthWeights;
}

export const DEFAULT_WARD_HEALTH_WEIGHTS: WardHealthWeights = WARD_HEALTH_INPUT_SPECS.reduce(
  (acc, spec) => {
    acc[spec.key] = spec.weight;
    return acc;
  },
  {} as WardHealthWeights
);

export const DEFAULT_WARD_HEALTH_CONFIG: WardHealthConfig = {
  weights: { ...DEFAULT_WARD_HEALTH_WEIGHTS },
};

export interface WardHealthBreakdownItem {
  input: string;
  raw: number;
  normalised: number;
  weight: number;
  contribution: number;
}

export interface WardRawMetrics {
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  slaBreachedComplaints: number;
  criticalComplaints: number;
  reopenedComplaints: number;
  averageResolutionHours: number;
}

export interface WardHealthScoreComputation {
  healthScore: number;
  resolutionRate: number;
  slaCompliance: number;
  averageResolutionHours: number;
  breakdown: WardHealthBreakdownItem[];
}

export function computeWardHealthFromMetrics(
  metrics: WardRawMetrics,
  config: WardHealthConfig = DEFAULT_WARD_HEALTH_CONFIG
): WardHealthScoreComputation {
  const {
    totalComplaints,
    resolvedComplaints,
    pendingComplaints,
    slaBreachedComplaints,
    criticalComplaints,
    reopenedComplaints,
    averageResolutionHours,
  } = metrics;

  const rawResolutionPct =
    totalComplaints > 0 ? Number(((resolvedComplaints / totalComplaints) * 100).toFixed(2)) : 100;
  const resolutionRate =
    totalComplaints > 0 ? Math.min(100, Math.max(0, Math.round(rawResolutionPct))) : 100;

  const rawSlaCompliancePct =
    totalComplaints > 0
      ? Number((((totalComplaints - slaBreachedComplaints) / totalComplaints) * 100).toFixed(2))
      : 100;
  const slaCompliance = totalComplaints > 0 ? Math.max(0, Math.round(rawSlaCompliancePct)) : 100;

  const rawSpeedHours = Number(averageResolutionHours.toFixed(2));
  const speedScore = Math.max(10, Math.min(100, Math.round(100 - (rawSpeedHours / 72) * 40)));

  const rawPendingPct =
    totalComplaints > 0 ? Number(((pendingComplaints / totalComplaints) * 100).toFixed(2)) : 0;
  const lowPendingRatioScore =
    totalComplaints > 0 ? Math.max(0, Math.round(100 - rawPendingPct)) : 100;

  const rawReopenedPct =
    totalComplaints > 0 ? Number(((reopenedComplaints / totalComplaints) * 100).toFixed(2)) : 0;
  const lowReopeningRatioScore =
    totalComplaints > 0 ? Math.max(0, Math.round(100 - rawReopenedPct * 5)) : 100;

  const rawCriticalPct =
    totalComplaints > 0 ? Number(((criticalComplaints / totalComplaints) * 100).toFixed(2)) : 0;
  const lowCriticalRatioScore =
    totalComplaints > 0 ? Math.max(0, Math.round(100 - rawCriticalPct * 2)) : 100;

  const rawValues: Record<keyof WardHealthWeights, { raw: number; normalised: number }> = {
    resolutionRate: { raw: rawResolutionPct, normalised: resolutionRate },
    slaCompliance: { raw: rawSlaCompliancePct, normalised: slaCompliance },
    resolutionSpeed: { raw: rawSpeedHours, normalised: speedScore },
    lowPendingRatio: { raw: rawPendingPct, normalised: lowPendingRatioScore },
    lowReopeningRatio: { raw: rawReopenedPct, normalised: lowReopeningRatioScore },
    lowCriticalRatio: { raw: rawCriticalPct, normalised: lowCriticalRatioScore },
  };

  const totalWeight = WARD_HEALTH_INPUT_SPECS.reduce(
    (sum, spec) => sum + (config.weights[spec.key] ?? spec.weight),
    0
  );

  const breakdown: WardHealthBreakdownItem[] = WARD_HEALTH_INPUT_SPECS.map((spec) => {
    const weight = config.weights[spec.key] ?? spec.weight;
    const effectiveWeight = totalWeight > 0 ? weight / totalWeight : 0;
    const { raw, normalised } = rawValues[spec.key];
    return {
      input: spec.input,
      raw,
      normalised,
      weight: Number(weight.toFixed(4)),
      contribution: Number((normalised * effectiveWeight).toFixed(2)),
    };
  });

  const rawScore = breakdown.reduce((sum, item) => sum + item.contribution, 0);
  const healthScore = Math.max(10, Math.min(100, Math.round(rawScore)));

  return {
    healthScore,
    resolutionRate,
    slaCompliance,
    averageResolutionHours: Math.round(averageResolutionHours),
    breakdown,
  };
}

export function generateWardHealthMethodologyMarkdown(
  specs: readonly WardHealthInputSpec[] = WARD_HEALTH_INPUT_SPECS
): string {
  const header = [
    "<!-- AUTO-GENERATED FROM server/src/config/wardHealth.config.ts — DO NOT EDIT MANUALLY -->",
    "",
    "| Input | Unit | Source | Normalisation | Weight | Why That Weight |",
    "| --- | --- | --- | --- | --- | --- |",
  ];

  const rows = specs.map(
    (s) =>
      `| ${s.input} | ${s.unit} | \`${s.source}\` | \`${s.normalisation}\` | ${s.weight.toFixed(2)} | ${s.rationale} |`
  );

  return [...header, ...rows, ""].join("\n");
}
