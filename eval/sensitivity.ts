import fs from "fs";
import path from "path";
import {
  DEFAULT_WARD_HEALTH_WEIGHTS,
  WARD_HEALTH_INPUT_SPECS,
  computeWardHealthFromMetrics,
  type WardHealthWeights,
  type WardRawMetrics,
} from "../server/src/config/wardHealth.config";

interface EvalWardProfile {
  wardName: string;
  city: string;
  metrics: WardRawMetrics;
}

// 10 realistic Indian municipal ward profiles spanning top performers, trade-off mid-tier wards,
// high-backlog wards, high-reopen wards, and distressed wards (aligned with seeded ward distributions).
const EVAL_WARDS: EvalWardProfile[] = [
  {
    wardName: "Ward A (Colaba & Fort)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 34,
      resolvedComplaints: 29,
      pendingComplaints: 3,
      slaBreachedComplaints: 2,
      criticalComplaints: 1,
      reopenedComplaints: 1,
      averageResolutionHours: 19,
    },
  },
  {
    wardName: "Ward H/West (Bandra West)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 36,
      resolvedComplaints: 27,
      pendingComplaints: 6,
      slaBreachedComplaints: 5,
      criticalComplaints: 2,
      reopenedComplaints: 2,
      averageResolutionHours: 29,
    },
  },
  {
    wardName: "Ward 4 (Kothrud)",
    city: "Pune",
    metrics: {
      totalComplaints: 30,
      resolvedComplaints: 21,
      pendingComplaints: 5,
      slaBreachedComplaints: 4,
      criticalComplaints: 2,
      reopenedComplaints: 0,
      averageResolutionHours: 26,
    },
  },
  {
    wardName: "Ward D (Malabar Hill)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 28,
      resolvedComplaints: 22,
      pendingComplaints: 4,
      slaBreachedComplaints: 6,
      criticalComplaints: 4,
      reopenedComplaints: 2,
      averageResolutionHours: 18,
    },
  },
  {
    wardName: "Ward K/West (Andheri West)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 35,
      resolvedComplaints: 22,
      pendingComplaints: 8,
      slaBreachedComplaints: 8,
      criticalComplaints: 3,
      reopenedComplaints: 3,
      averageResolutionHours: 41,
    },
  },
  {
    wardName: "Ward 8 (Aundh)",
    city: "Pune",
    metrics: {
      totalComplaints: 32,
      resolvedComplaints: 18,
      pendingComplaints: 7,
      slaBreachedComplaints: 5,
      criticalComplaints: 2,
      reopenedComplaints: 1,
      averageResolutionHours: 36,
    },
  },
  {
    wardName: "Ward T (Mulund)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 31,
      resolvedComplaints: 19,
      pendingComplaints: 6,
      slaBreachedComplaints: 9,
      criticalComplaints: 3,
      reopenedComplaints: 2,
      averageResolutionHours: 44,
    },
  },
  {
    wardName: "Ward S (Bhandup & Powai)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 32,
      resolvedComplaints: 16,
      pendingComplaints: 10,
      slaBreachedComplaints: 11,
      criticalComplaints: 4,
      reopenedComplaints: 4,
      averageResolutionHours: 54,
    },
  },
  {
    wardName: "Ward L (Kurla)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 38,
      resolvedComplaints: 16,
      pendingComplaints: 12,
      slaBreachedComplaints: 14,
      criticalComplaints: 5,
      reopenedComplaints: 3,
      averageResolutionHours: 61,
    },
  },
  {
    wardName: "Ward M/East (Govandi & Mankhurd)",
    city: "Mumbai",
    metrics: {
      totalComplaints: 33,
      resolvedComplaints: 11,
      pendingComplaints: 14,
      slaBreachedComplaints: 17,
      criticalComplaints: 6,
      reopenedComplaints: 5,
      averageResolutionHours: 68,
    },
  },
];

// Deterministic PRNG (Mulberry32) for reproducible 200-trial runs
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Compute fractional average ranks (descending score => rank 1 is highest healthScore)
function toAverageRanksDescending(scores: number[]): number[] {
  const indexed = scores.map((score, index) => ({ score, index }));
  indexed.sort((a, b) => b.score - a.score);

  const ranks = new Array<number>(scores.length);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1]!.score === indexed[i]!.score) {
      j++;
    }
    // 1-indexed average rank for tied items
    const avgRank = (i + 1 + (j + 1)) / 2;
    for (let k = i; k <= j; k++) {
      ranks[indexed[k]!.index] = avgRank;
    }
    i = j + 1;
  }
  return ranks;
}

function spearmanCorrelation(scoresA: number[], scoresB: number[]): number {
  const ranksA = toAverageRanksDescending(scoresA);
  const ranksB = toAverageRanksDescending(scoresB);
  const n = ranksA.length;

  const meanA = ranksA.reduce((s, v) => s + v, 0) / n;
  const meanB = ranksB.reduce((s, v) => s + v, 0) / n;

  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = ranksA[i]! - meanA;
    const db = ranksB[i]! - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }

  const denom = Math.sqrt(denA * denB);
  return denom === 0 ? 1 : Number((num / denom).toFixed(6));
}

function scoreWards(weights: WardHealthWeights): { wardName: string; score: number }[] {
  return EVAL_WARDS.map((w) => ({
    wardName: w.wardName,
    score: computeWardHealthFromMetrics(w.metrics, { weights }).healthScore,
  }));
}

function findPrimaryDrivingInput(
  deltas: Record<keyof WardHealthWeights, number>,
  baseScores: number[],
  perturbedWeights: WardHealthWeights
): { key: keyof WardHealthWeights; input: string; singleInputCorrelation: number; deltaPct: number } {
  let worstKey: keyof WardHealthWeights = "resolutionRate";
  let worstSingleCorr = Infinity;
  let maxImpact = -1;

  for (const spec of WARD_HEALTH_INPUT_SPECS) {
    const key = spec.key;
    const isolatedWeights: WardHealthWeights = {
      ...DEFAULT_WARD_HEALTH_WEIGHTS,
      [key]: perturbedWeights[key],
    };
    const isolatedScores = scoreWards(isolatedWeights).map((s) => s.score);
    const singleCorr = spearmanCorrelation(baseScores, isolatedScores);
    const absShift = Math.abs(deltas[key]) * DEFAULT_WARD_HEALTH_WEIGHTS[key];

    if (singleCorr < worstSingleCorr || (singleCorr === worstSingleCorr && absShift > maxImpact)) {
      worstSingleCorr = singleCorr;
      maxImpact = absShift;
      worstKey = key;
    }
  }

  const spec = WARD_HEALTH_INPUT_SPECS.find((s) => s.key === worstKey)!;
  return {
    key: worstKey,
    input: spec.input,
    singleInputCorrelation: worstSingleCorr,
    deltaPct: Number((deltas[worstKey] * 100).toFixed(2)),
  };
}

export function runSensitivityAnalysis(iterations = 200, seed = 20261205) {
  const rng = createSeededRng(seed);
  const weightKeys = Object.keys(DEFAULT_WARD_HEALTH_WEIGHTS) as (keyof WardHealthWeights)[];

  const baseScored = scoreWards(DEFAULT_WARD_HEALTH_WEIGHTS);
  const baseScores = baseScored.map((s) => s.score);
  const baseRanking = [...baseScored]
    .sort((a, b) => b.score - a.score)
    .map((s, idx) => ({ rank: idx + 1, ...s }));

  const trialResults: {
    iteration: number;
    spearman: number;
    deltasPct: Record<keyof WardHealthWeights, number>;
    perturbedWeights: WardHealthWeights;
    scores: { wardName: string; score: number }[];
    drivingInput: string;
  }[] = [];

  for (let i = 1; i <= iterations; i++) {
    const deltas = {} as Record<keyof WardHealthWeights, number>;
    const perturbedWeights = {} as WardHealthWeights;

    for (const key of weightKeys) {
      const delta = (rng() * 2 - 1) * 0.2; // uniform in [-0.20, +0.20]
      deltas[key] = delta;
      perturbedWeights[key] = Number((DEFAULT_WARD_HEALTH_WEIGHTS[key] * (1 + delta)).toFixed(6));
    }

    const perturbedScored = scoreWards(perturbedWeights);
    const perturbedScores = perturbedScored.map((s) => s.score);
    const spearman = spearmanCorrelation(baseScores, perturbedScores);
    const driver = findPrimaryDrivingInput(deltas, baseScores, perturbedWeights);

    const deltasPct = {} as Record<keyof WardHealthWeights, number>;
    for (const key of weightKeys) {
      deltasPct[key] = Number((deltas[key] * 100).toFixed(2));
    }

    trialResults.push({
      iteration: i,
      spearman,
      deltasPct,
      perturbedWeights,
      scores: perturbedScored,
      drivingInput: driver.input,
    });
  }

  let worstTrial = trialResults[0]!;
  let minSpearman = worstTrial.spearman;
  let sumSpearman = 0;

  for (const trial of trialResults) {
    sumSpearman += trial.spearman;
    if (trial.spearman < minSpearman) {
      minSpearman = trial.spearman;
      worstTrial = trial;
    }
  }

  // Re-evaluate single-factor driver on the exact worst trial
  const worstDeltas = {} as Record<keyof WardHealthWeights, number>;
  for (const key of weightKeys) {
    worstDeltas[key] = worstTrial.deltasPct[key] / 100;
  }
  const worstDriver = findPrimaryDrivingInput(worstDeltas, baseScores, worstTrial.perturbedWeights);

  // Also run exhaustive single-input ±20% extreme sweep to identify the most structurally sensitive input
  const singleInputSensitivity = WARD_HEALTH_INPUT_SPECS.map((spec) => {
    const lowWeights = {
      ...DEFAULT_WARD_HEALTH_WEIGHTS,
      [spec.key]: Number((spec.weight * 0.8).toFixed(6)),
    };
    const highWeights = {
      ...DEFAULT_WARD_HEALTH_WEIGHTS,
      [spec.key]: Number((spec.weight * 1.2).toFixed(6)),
    };
    const lowCorr = spearmanCorrelation(
      baseScores,
      scoreWards(lowWeights).map((s) => s.score)
    );
    const highCorr = spearmanCorrelation(
      baseScores,
      scoreWards(highWeights).map((s) => s.score)
    );
    return {
      key: spec.key,
      input: spec.input,
      baseWeight: spec.weight,
      minus20PctSpearman: lowCorr,
      plus20PctSpearman: highCorr,
      minSpearman: Math.min(lowCorr, highCorr),
    };
  });

  const meanSpearman = Number((sumSpearman / trialResults.length).toFixed(6));
  const summary = {
    iterations,
    perturbationBand: "+/-20% independent per weight",
    seed,
    targetMinSpearman: 0.9,
    passed: minSpearman >= 0.9,
    meanSpearman,
    worstCaseSpearman: minSpearman,
    worstCaseIteration: worstTrial.iteration,
    worstCaseDrivingInput: worstDriver.input,
    worstCaseDriverDetails: worstDriver,
    baseWeights: DEFAULT_WARD_HEALTH_WEIGHTS,
    baseRanking,
    worstCaseTrial: {
      iteration: worstTrial.iteration,
      spearman: worstTrial.spearman,
      deltasPct: worstTrial.deltasPct,
      perturbedWeights: worstTrial.perturbedWeights,
      ranking: [...worstTrial.scores]
        .sort((a, b) => b.score - a.score)
        .map((s, idx) => ({ rank: idx + 1, ...s })),
    },
    singleInputSensitivity,
    trialsSummary: trialResults.map(({ iteration, spearman, deltasPct, drivingInput }) => ({
      iteration,
      spearman,
      deltasPct,
      drivingInput,
    })),
  };

  return summary;
}

if (require.main === module) {
  const results = runSensitivityAnalysis(200);
  const outPath = path.resolve(__dirname, "results.json");
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2) + "\n", "utf8");

  console.log("=== NagarWatch Ward Health Weight Sensitivity Run ===");
  console.log(`Iterations:          ${results.iterations}`);
  console.log(`Perturbation:        ${results.perturbationBand}`);
  console.log(`Mean Spearman rho:   ${results.meanSpearman}`);
  console.log(`Worst Spearman rho:  ${results.worstCaseSpearman} (Iteration #${results.worstCaseIteration})`);
  console.log(`Cause / Input:       ${results.worstCaseDrivingInput} (delta ${results.worstCaseDriverDetails.deltaPct}%)`);
  console.log(`Target >= 0.90:      ${results.passed ? "PASS" : "FAIL"}`);
  console.log(`Results saved to:    ${outPath}`);

  if (!results.passed) {
    process.exitCode = 1;
  }
}
