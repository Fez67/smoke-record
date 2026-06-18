# Calendar Modal And Tar Chart Usability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep calendar records and record entry usable with large datasets and short screens while giving nominal tar statistics period-appropriate chart forms.

**Architecture:** Add a pure chart-variant selector for testable period semantics, then conditionally render Recharts variants inside existing chart frames. Constrain calendar and modal scrolling at their ownership boundaries without changing record data or page navigation.

**Tech Stack:** React 19, TypeScript, Vitest, Recharts, Tailwind CSS

---

### Task 1: Protect Period-Specific Tar Chart Semantics

**Files:**
- Create: `src/lib/chart-variant.ts`
- Create: `src/lib/chart-variant.test.ts`
- Modify: `src/components/charts/TrendChart.tsx`
- Modify: `src/components/charts/HourDistributionChart.tsx`

- [ ] Add tests asserting tar day=scatter, week=area, month=line, year=bar and count behavior remains unchanged.
- [ ] Run the focused test and confirm it fails before the selector exists.
- [ ] Implement the selector and render the matching Recharts component.
- [ ] Change only the tar hourly distribution to a line chart.
- [ ] Run the focused test and production build.

### Task 2: Constrain Calendar Details And Enlarge Navigation

**Files:**
- Create: `src/components/calendar/calendar-layout.test.ts`
- Modify: `src/components/calendar/DayDetail.tsx`
- Modify: `src/components/calendar/MonthCalendar.tsx`

- [ ] Add source regression assertions for a fixed scroll viewport and 48px month buttons.
- [ ] Run the focused test and confirm it fails.
- [ ] Make the detail card a fixed-height flex column with an internal record scroller.
- [ ] Increase month buttons and icons.
- [ ] Run the focused test.

### Task 3: Keep Record Modal Actions Reachable

**Files:**
- Create: `src/components/record/record-modal-layout.test.ts`
- Modify: `src/components/ui/Modal.tsx`
- Modify: `src/components/record/RecordModal.tsx`
- Modify: `src/components/record/ReasonSelector.tsx`
- Modify: `src/styles/globals.css`

- [ ] Add source regression assertions for viewport max height, internal vertical scrolling, sticky actions, and horizontal chip rows.
- [ ] Run the focused test and confirm it fails.
- [ ] Convert the modal shell to a max-height flex layout.
- [ ] Make the form action row sticky.
- [ ] Convert reason and history rows to single-line horizontal scrollers.
- [ ] Run the focused test.

### Task 4: Verify

- [ ] Run `npm test`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Verify calendar with many records at mobile and desktop sizes.
- [ ] Verify the record modal at a short mobile viewport.
- [ ] Verify all four tar periods and dark appearance.
