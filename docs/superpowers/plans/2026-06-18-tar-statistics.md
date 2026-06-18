# Tar Statistics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a nominal tar statistics dimension to every statistics period while preserving the existing page structure and correcting health-related limit wording.

**Architecture:** Extend the pure statistics layer with metric-aware aggregation, then pass a `metric` prop into existing chart components so they can switch labels, units, tooltips, and data without duplicating the page. Keep persisted records and settings unchanged; the UI-only metric selection remains local state.

**Tech Stack:** React 19, TypeScript, Vitest, Recharts, GSAP, Tailwind CSS

---

### Task 1: Add Nominal Tar Aggregations

**Files:**
- Create: `src/lib/stats.test.ts`
- Modify: `src/lib/stats.ts`
- Modify: `src/models/smoke.ts`

- [ ] Write failing tests for tar summary, missing-value completeness, trend aggregation, reason ranking, cigarette ranking, hour distribution, and insights.
- [ ] Run `npm test -- src/lib/stats.test.ts` and confirm failures are caused by missing tar APIs.
- [ ] Add a `StatsMetric` type and metric-aware pure aggregation functions.
- [ ] Run the focused tests and confirm they pass.

### Task 2: Make Existing Charts Metric-Aware

**Files:**
- Modify: `src/components/charts/TrendChart.tsx`
- Modify: `src/components/charts/ReasonRankChart.tsx`
- Modify: `src/components/charts/HourDistributionChart.tsx`
- Modify: `src/components/charts/DonutChart.tsx`

- [ ] Add metric-dependent titles, descriptions, tooltip formatting, units, and decimal axes.
- [ ] Keep the existing chart layout and colors unchanged.
- [ ] Confirm the production TypeScript build passes.

### Task 3: Add The Independent Metric Control

**Files:**
- Modify: `src/features/stats/StatsPage.tsx`

- [ ] Add local `metric` state with count as the default.
- [ ] Render the independent dimension row from approved layout A.
- [ ] Switch all summary cards, charts, distributions, and insights from the same metric state.
- [ ] Add a scoped `useGSAP` transition and disable it for reduced motion.
- [ ] Show the nominal-value disclaimer only in tar mode.

### Task 4: Correct Reduction Recommendation Wording

**Files:**
- Modify: `src/components/settings/TargetSettings.tsx`
- Modify: `src/components/settings/LimitRecommendationModal.tsx`
- Modify: `src/lib/limit-recommendation.ts`
- Modify: `src/lib/limit-recommendation.test.ts`

- [ ] Update user-facing labels from a recommended safe-looking limit to a reduction-plan starting point.
- [ ] Replace pseudo-precise health weighting with a fixed 15% reduction starting point while preserving persisted `dailyTarget` behavior.
- [ ] Add wording assertions that prohibit implying a safe smoking amount.

### Task 5: Verify

- [ ] Run `npm test`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Verify count and tar modes on mobile and desktop.
- [ ] Verify light and dark appearances and reduced-motion behavior.
