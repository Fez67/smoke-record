# Calendar Primary Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the monthly calendar the first content users see on the calendar page and move annual activity insights below it.

**Architecture:** Preserve all existing calendar components and state flow. Change only the render order in `CalendarPage`, protected by a structural regression test that asserts the monthly calendar appears before the activity heatmap.

**Tech Stack:** React 19, TypeScript, Vitest, Vite

---

### Task 1: Protect And Change Calendar Section Order

**Files:**
- Create: `src/features/calendar/CalendarPage.test.ts`
- Modify: `src/features/calendar/CalendarPage.tsx`

- [ ] **Step 1: Write the failing test**

Read the page source and assert that the `MonthCalendar` JSX occurrence is before the `ActivityHeatmap` JSX occurrence.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/features/calendar/CalendarPage.test.ts`

Expected: FAIL because `ActivityHeatmap` currently appears first.

- [ ] **Step 3: Write minimal implementation**

Move `<ActivityHeatmap records={store.records} settings={store.data.settings} />` below the grid containing `MonthCalendar` and `DayDetail`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/features/calendar/CalendarPage.test.ts`

Expected: PASS.

- [ ] **Step 5: Verify the application**

Run `npm test`, `npm run lint`, and `npm run build`, then inspect `#calendar` at mobile and desktop viewport sizes.
