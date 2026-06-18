# Delete Dialog And Reduction Recommendation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace browser-native record deletion and health selection UI while implementing a validated, explainable reduction starting-point algorithm.

**Architecture:** Keep UI state local to each page, share a record-specific deletion dialog, and isolate questionnaire validation and recommendation calculation in pure tested functions. Persist only the resulting daily limit, leaving the storage schema unchanged.

**Tech Stack:** React 19, TypeScript, Vitest, Tailwind CSS, lucide-react

---

### Task 1: Recommendation Validation And Weights

**Files:**
- Modify: `src/lib/limit-recommendation.test.ts`
- Modify: `src/lib/limit-recommendation.ts`

- [ ] Add failing tests for the 73-year floor, current-age floor, 22-year-old example, health weights, disease handling, and factor breakdown.
- [ ] Run the focused test and confirm the failures reflect the old fixed 15% algorithm.
- [ ] Implement pure validation and weighted calculation.
- [ ] Run the focused test and confirm all recommendation tests pass.

### Task 2: Custom Health Status Control

**Files:**
- Create: `src/components/settings/HealthStatusSelector.tsx`
- Create: `src/components/settings/health-status-selector.test.ts`
- Modify: `src/components/settings/LimitRecommendationModal.tsx`

- [ ] Add a source regression test requiring radiogroup semantics and prohibiting a native select.
- [ ] Run the focused test and confirm it fails.
- [ ] Implement the four-option selector and integrate it into the questionnaire.
- [ ] Display factor breakdown and updated safety wording.
- [ ] Run the focused test and production build.

### Task 3: Styled Record Deletion Dialog

**Files:**
- Create: `src/components/record/DeleteRecordDialog.tsx`
- Create: `src/components/record/delete-record-dialog.test.ts`
- Modify: `src/features/today/TodayPage.tsx`
- Modify: `src/features/calendar/CalendarPage.tsx`

- [ ] Add source regression tests requiring the shared dialog and rejecting browser `confirm`.
- [ ] Run the focused test and confirm it fails.
- [ ] Store the pending record in page state and open the shared dialog.
- [ ] Delete only after explicit confirmation and clear pending state.
- [ ] Run focused tests.

### Task 4: Verify

- [ ] Run `npm test`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Verify deletion dialog from today and calendar pages.
- [ ] Verify questionnaire validation, health selection, factor details, mobile layout, and dark appearance.
