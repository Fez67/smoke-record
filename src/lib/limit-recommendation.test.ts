import { describe, expect, it } from "vitest";
import { calculateRecommendedLimit } from "./limit-recommendation";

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

  it("never recommends more than current daily consumption", () => {
    const result = calculateRecommendedLimit({
      age: 30,
      smokingYears: 5,
      currentDaily: 10,
      healthStatus: "good",
      smokingRelatedDisease: false,
      desiredAge: 85,
    });

    expect(result.status).toBe("reduction");
    expect(result.recommendedLimit).toBeLessThan(10);
    expect(result.recommendedLimit).toBeGreaterThanOrEqual(0);
  });

  it("applies a stronger reduction for higher health risk", () => {
    const lowRisk = calculateRecommendedLimit({
      age: 30,
      smokingYears: 5,
      currentDaily: 20,
      healthStatus: "good",
      smokingRelatedDisease: false,
      desiredAge: 80,
    });
    const higherRisk = calculateRecommendedLimit({
      age: 55,
      smokingYears: 25,
      currentDaily: 20,
      healthStatus: "chronic",
      smokingRelatedDisease: false,
      desiredAge: 80,
    });

    expect(higherRisk.recommendedLimit).toBeLessThan(lowRisk.recommendedLimit);
  });
});
