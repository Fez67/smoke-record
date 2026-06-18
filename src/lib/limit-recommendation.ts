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
  reductionRate: number;
  summary: string;
};

export function calculateRecommendedLimit(input: LimitQuestionnaire): LimitRecommendation {
  const currentDaily = Math.max(0, Math.round(input.currentDaily));

  if (input.age < 18) {
    return {
      status: "minor",
      recommendedLimit: 0,
      reductionRate: 1,
      summary: "未成年人不应吸烟。请停止使用烟草，并向监护人、医生或学校健康人员寻求帮助。",
    };
  }

  if (input.smokingRelatedDisease || input.healthStatus === "serious") {
    return {
      status: "professional-support",
      recommendedLimit: 0,
      reductionRate: 1,
      summary: "基于你填写的健康情况，不建议继续设置可吸烟限额。请尽快联系医生或专业戒烟服务。",
    };
  }

  let reductionRate = 0.15;
  if (input.age >= 45) reductionRate += 0.05;
  if (input.age >= 60) reductionRate += 0.05;
  if (input.smokingYears >= 10) reductionRate += 0.05;
  if (input.smokingYears >= 20) reductionRate += 0.05;
  if (input.healthStatus === "minor") reductionRate += 0.05;
  if (input.healthStatus === "chronic") reductionRate += 0.15;
  if (input.desiredAge - input.age >= 30) reductionRate += 0.05;
  reductionRate = Math.min(reductionRate, 0.5);

  const reduced = Math.floor(currentDaily * (1 - reductionRate));
  const recommendedLimit = currentDaily > 0 ? Math.min(currentDaily - 1, Math.max(0, reduced)) : 0;

  return {
    status: "reduction",
    recommendedLimit,
    reductionRate,
    summary:
      recommendedLimit === 0
        ? "参考限额为 0。完全停止吸烟对健康最有利。"
        : `建议先将每日限额设为 ${recommendedLimit} 次，并继续逐步降低。任何吸烟量都不是安全的。`,
  };
}
