/**
 * Deterministic financial, traffic, and cost calculation helpers for 机场榜 (jichangb.homes).
 * Rejects zero, negative, NaN, Infinity, and missing required fields explicitly.
 */

export interface CostCalcResult {
  valid: boolean;
  error?: string;
  yearlyEquivalentMonthly: number | null;
  monthlyAnnualizedBudget: number | null;
  nominalCostPerGB: number | null;
  estimatedMonths: number | null;
}

export function isValidPositiveNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0;
}

export function isValidNonNegativeNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}

export function calculatePlanMetrics(params: {
  billingCycle: 'monthly' | 'yearly' | 'one-time' | 'quarterly' | 'semi-annual';
  actualPrice: number | null;
  trafficAmountGB: number | null;
  expectedMonthlyUsageGB?: number | null;
}): CostCalcResult {
  const { billingCycle, actualPrice, trafficAmountGB, expectedMonthlyUsageGB } = params;

  if (!isValidPositiveNumber(actualPrice)) {
    return {
      valid: false,
      error: '实际付款金额必须为大于 0 的有效数值（未知价格不可参与计算）。',
      yearlyEquivalentMonthly: null,
      monthlyAnnualizedBudget: null,
      nominalCostPerGB: null,
      estimatedMonths: null,
    };
  }

  if (trafficAmountGB !== null && !isValidPositiveNumber(trafficAmountGB)) {
    return {
      valid: false,
      error: '流量额度必须大于 0（未知或 0 流量不可计算单位成本）。',
      yearlyEquivalentMonthly: null,
      monthlyAnnualizedBudget: null,
      nominalCostPerGB: null,
      estimatedMonths: null,
    };
  }

  let yearlyEquivalentMonthly: number | null = null;
  let monthlyAnnualizedBudget: number | null = null;
  let nominalCostPerGB: number | null = null;
  let estimatedMonths: number | null = null;

  if (billingCycle === 'yearly') {
    yearlyEquivalentMonthly = Number((actualPrice / 12).toFixed(2));
    if (isValidPositiveNumber(trafficAmountGB)) {
      // Assumes trafficAmountGB is monthly reset quota across 12 months
      nominalCostPerGB = Number((actualPrice / (trafficAmountGB * 12)).toFixed(4));
    }
  } else if (billingCycle === 'monthly') {
    monthlyAnnualizedBudget = Number((actualPrice * 12).toFixed(2));
    if (isValidPositiveNumber(trafficAmountGB)) {
      nominalCostPerGB = Number((actualPrice / trafficAmountGB).toFixed(4));
    }
  } else if (billingCycle === 'quarterly') {
    if (isValidPositiveNumber(trafficAmountGB)) {
      nominalCostPerGB = Number((actualPrice / (trafficAmountGB * 3)).toFixed(4));
    }
  } else if (billingCycle === 'semi-annual') {
    if (isValidPositiveNumber(trafficAmountGB)) {
      nominalCostPerGB = Number((actualPrice / (trafficAmountGB * 6)).toFixed(4));
    }
  } else if (billingCycle === 'one-time') {
    if (isValidPositiveNumber(trafficAmountGB)) {
      nominalCostPerGB = Number((actualPrice / trafficAmountGB).toFixed(4));
      if (isValidPositiveNumber(expectedMonthlyUsageGB)) {
        estimatedMonths = Number((trafficAmountGB / expectedMonthlyUsageGB).toFixed(1));
      }
    }
  }

  return {
    valid: true,
    yearlyEquivalentMonthly,
    monthlyAnnualizedBudget,
    nominalCostPerGB,
    estimatedMonths,
  };
}

export interface ShortDramaCostInput {
  episodes: number;
  secondsPerEpisode: number;
  reworkFactor: number;
  pricePerSecond: number;
  membershipAllocated: number;
  assetCost: number;
  audioCost: number;
  laborCost: number;
  otherCost: number;
}

export interface ShortDramaCostOutput {
  valid: boolean;
  error?: string;
  estimatedGeneratedSeconds: number | null;
  generationCost: number | null;
  extraNonDuplicatedCost: number | null;
  totalBudget: number | null;
  costPerEpisode: number | null;
}

export function calculateShortDramaBudget(input: ShortDramaCostInput): ShortDramaCostOutput {
  if (!isValidPositiveNumber(input.episodes) || !isValidPositiveNumber(input.secondsPerEpisode)) {
    return {
      valid: false,
      error: '集数与每集成片秒数必须大于 0。',
      estimatedGeneratedSeconds: null,
      generationCost: null,
      extraNonDuplicatedCost: null,
      totalBudget: null,
      costPerEpisode: null,
    };
  }
  if (!isValidPositiveNumber(input.reworkFactor)) {
    return {
      valid: false,
      error: '生成及返工系数必须大于 0（例如 2.5 表示平均出片 1 秒需生成 2.5 秒）。',
      estimatedGeneratedSeconds: null,
      generationCost: null,
      extraNonDuplicatedCost: null,
      totalBudget: null,
      costPerEpisode: null,
    };
  }
  const fields = [
    input.pricePerSecond,
    input.membershipAllocated,
    input.assetCost,
    input.audioCost,
    input.laborCost,
    input.otherCost,
  ];
  if (fields.some((f) => !isValidNonNegativeNumber(f))) {
    return {
      valid: false,
      error: '所有费用输入不得为负数或非数字。',
      estimatedGeneratedSeconds: null,
      generationCost: null,
      extraNonDuplicatedCost: null,
      totalBudget: null,
      costPerEpisode: null,
    };
  }

  const estimatedGeneratedSeconds = Number(
    (input.episodes * input.secondsPerEpisode * input.reworkFactor).toFixed(2)
  );
  const generationCost = Number((estimatedGeneratedSeconds * input.pricePerSecond).toFixed(2));
  const extraNonDuplicatedCost = Number(
    (
      input.membershipAllocated +
      input.assetCost +
      input.audioCost +
      input.laborCost +
      input.otherCost
    ).toFixed(2)
  );
  const totalBudget = Number((generationCost + extraNonDuplicatedCost).toFixed(2));
  const costPerEpisode = Number((totalBudget / input.episodes).toFixed(2));

  return {
    valid: true,
    estimatedGeneratedSeconds,
    generationCost,
    extraNonDuplicatedCost,
    totalBudget,
    costPerEpisode,
  };
}

export function formatIsoDateYmd(dateStr?: string | null): string {
  if (!dateStr) return '待核实';
  const m = String(dateStr).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : String(dateStr);
}
