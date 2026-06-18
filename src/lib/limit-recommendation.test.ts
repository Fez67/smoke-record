import { describe, expect, it } from "vitest";
import {
  GLOBAL_LIFE_EXPECTANCY_FLOOR,
  calculateRecommendedLimit,
  validateLimitQuestionnaire,
} from "./limit-recommendation";

describe("calculateRecommendedLimit", () => {
  it("blocks minors and returns a zero limit", () => {
    const result = calculateRecommendedLimit({
      age: 17,
      smokingYears: 2,
      currentDaily: 8,
      healthStatus: "good",
      smokingRelatedDisease: false,
      desiredAge: 80,
    });

    expect(result.status).toBe("minor");
    expect(result.recommendedLimit).toBe(0);
  });

  it("uses 73 as the global life expectancy floor", () => {
    expect(GLOBAL_LIFE_EXPECTANCY_FLOOR).toBe(73);
    expect(
      validateLimitQuestionnaire({
        age: 22,
        smokingYears: 4,
        currentDaily: 10,
        healthStatus: "good",
        smokingRelatedDisease: false,
        desiredAge: 72,
      }),
    ).toContain("73");
    expect(
      validateLimitQuestionnaire({
        age: 22,
        smokingYears: 4,
        currentDaily: 10,
        healthStatus: "good",
        smokingRelatedDisease: false,
        desiredAge: 73,
      }),
    ).toBeUndefined();
  });

  it("requires users older than the global floor to choose a future age", () => {
    expect(
      validateLimitQuestionnaire({
        age: 76,
        smokingYears: 20,
        currentDaily: 8,
        healthStatus: "good",
        smokingRelatedDisease: false,
        desiredAge: 76,
      }),
    ).toContain("77");
  });

  it("returns zero when smoking has already caused disease", () => {
    const result = calculateRecommendedLimit({
      age: 45,
      smokingYears: 20,
      currentDaily: 15,
      healthStatus: "chronic",
      smokingRelatedDisease: true,
      desiredAge: 80,
    });

    expect(result.status).toBe("professional-support");
    expect(result.recommendedLimit).toBe(0);
  });

  it("calculates the approved 22-year-old example with an explainable 26 percent reduction", () => {
    const result = calculateRecommendedLimit({
      age: 22,
      smokingYears: 4,
      currentDaily: 10,
      healthStatus: "good",
      smokingRelatedDisease: false,
      desiredAge: 80,
    });

    expect(result.status).toBe("reduction");
    expect(result.reductionRate).toBe(0.26);
    expect(result.recommendedReduction).toBe(3);
    expect(result.recommendedLimit).toBe(7);
    expect(result.factors.map((factor) => factor.rate)).toEqual([0.1, 0.03, 0.09, 0, 0.04]);
    expect(result.summary).toContain("第一阶段");
    expect(result.summary).toContain("不代表安全吸烟量");
  });

  it("applies a stronger health weight for chronic conditions", () => {
    const result = calculateRecommendedLimit({
      age: 40,
      smokingYears: 10,
      currentDaily: 20,
      healthStatus: "chronic",
      smokingRelatedDisease: false,
      desiredAge: 85,
    });

    expect(result.status).toBe("reduction");
    expect(result.factors.find((factor) => factor.key === "health")?.rate).toBe(0.08);
    expect(result.reductionRate).toBeGreaterThan(0.15);
  });
});
