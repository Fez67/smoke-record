export type HealthStatus = "good" | "minor" | "chronic" | "serious";

export type LimitQuestionnaire = {
  age: number;
  smokingYears: number;
  currentDaily: number;
  healthStatus: HealthStatus;
  smokingRelatedDisease: boolean;
  desiredAge: number;
};

export type LimitRecommendation = {
  status: "minor" | "professional-support" | "reduction";
  recommendedLimit: number;
  recommendedReduction: number;
  reductionRate: number;
  summary: string;
  factors: RecommendationFactor[];
};

export type RecommendationFactor = {
  key: "base" | "daily" | "smoking-history" | "health" | "longevity";
  label: string;
  rate: number;
  detail: string;
};

export const GLOBAL_LIFE_EXPECTANCY_FLOOR = 73;

export function validateLimitQuestionnaire(input: LimitQuestionnaire): string | undefined {
  if (input.age <= 0 || input.age > 120) return "请输入有效年龄。";
  if (input.smokingYears < 0 || input.smokingYears > input.age) return "烟龄不能大于当前年龄。";
  if (input.currentDaily < 0 || input.currentDaily > 100) return "当前日均数量应在 0 到 100 之间。";
  if (input.desiredAge > 130) return "希望存活年龄应不高于130岁。";

  const minimumDesiredAge = Math.max(GLOBAL_LIFE_EXPECTANCY_FLOOR, Math.floor(input.age) + 1);
  if (input.desiredAge < minimumDesiredAge) {
    return `希望存活年龄请填写至少 ${minimumDesiredAge} 岁。该基准不用于预测个人寿命，只用于避免以过低目标放宽减量建议。`;
  }
  return undefined;
}

export function calculateRecommendedLimit(input: LimitQuestionnaire): LimitRecommendation {
  const currentDaily = Math.max(0, Math.round(input.currentDaily));

  if (input.age < 18) {
    return {
      status: "minor",
      recommendedLimit: 0,
      recommendedReduction: currentDaily,
      reductionRate: 1,
      summary: "未成年人不应吸烟。请停止使用烟草，并向监护人、医生或学校健康人员寻求帮助。",
      factors: [],
    };
  }

  if (input.smokingRelatedDisease || input.healthStatus === "serious") {
    return {
      status: "professional-support",
      recommendedLimit: 0,
      recommendedReduction: currentDaily,
      reductionRate: 1,
      summary: "基于你填写的健康情况，不建议继续设置可吸烟限额。请尽快联系医生或专业戒烟服务。",
      factors: [],
    };
  }

  const adultSmokingYears = Math.max(input.age - 18, 1);
  const adultSmokingRatio = Math.min(Math.max(input.smokingYears / adultSmokingYears, 0), 1);
  const dailyRate = currentDaily <= 5 ? 0 : currentDaily <= 10 ? 0.03 : currentDaily <= 20 ? 0.06 : currentDaily <= 30 ? 0.09 : 0.12;
  const historyRate =
    adultSmokingRatio < 0.25 ? 0 : adultSmokingRatio < 0.5 ? 0.03 : adultSmokingRatio < 0.75 ? 0.06 : 0.09;
  const healthRate = input.healthStatus === "minor" ? 0.04 : input.healthStatus === "chronic" ? 0.08 : 0;
  const longevityRate = input.desiredAge >= 90 ? 0.06 : input.desiredAge >= 80 ? 0.04 : 0.02;
  const factors: RecommendationFactor[] = [
    { key: "base", label: "基础减量", rate: 0.1, detail: "所有有效成年输入采用相同基础起点。" },
    { key: "daily", label: "当前日均", rate: dailyRate, detail: `当前填写为每日 ${currentDaily} 次。` },
    {
      key: "smoking-history",
      label: "成年阶段吸烟占比",
      rate: historyRate,
      detail: `烟龄约占成年阶段的 ${Math.round(adultSmokingRatio * 100)}%。`,
    },
    {
      key: "health",
      label: "健康情况",
      rate: healthRate,
      detail:
        input.healthStatus === "good"
          ? "目前填写为总体良好。"
          : input.healthStatus === "minor"
            ? "目前填写为偶有不适或体检异常。"
            : "目前填写为有慢性健康问题。",
    },
    {
      key: "longevity",
      label: "寿命目标",
      rate: longevityRate,
      detail: `希望存活至 ${input.desiredAge} 岁。该项不是寿命预测。`,
    },
  ];
  const rawRate = factors.reduce((sum, factor) => sum + factor.rate, 0);
  const reductionRate = Math.round(Math.min(0.4, Math.max(0.15, rawRate)) * 100) / 100;
  const recommendedReduction = currentDaily > 0 ? Math.max(1, Math.ceil(currentDaily * reductionRate)) : 0;
  const recommendedLimit = Math.max(0, currentDaily - recommendedReduction);

  return {
    status: "reduction",
    recommendedLimit,
    recommendedReduction,
    reductionRate,
    factors,
    summary:
      recommendedLimit === 0
        ? "建议第一阶段减量起点为 0。完全停止吸烟对健康最有利，该结果不代表安全吸烟量。"
        : `建议将 ${recommendedLimit} 次作为第一阶段每日减量起点，比当前日均减少 ${recommendedReduction} 次。该结果不代表安全吸烟量、医学诊断或寿命预测。`,
  };
}
