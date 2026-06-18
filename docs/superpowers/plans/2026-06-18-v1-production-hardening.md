# 烟量记录 V1 上线加固实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复 V1 审查确认的 7 类问题，使应用达到 Vercel Preview 部署和长期个人使用的质量基线。

**Architecture:** 将周期统计、存储校验、记录超限策略和 UI 状态拆成可测试的纯函数；页面仅组合流程。统一 Modal 承担确认、错误和可访问性，路由懒加载隔离 Recharts，PWA 构建交给与 Vite 7 兼容的插件。

**Tech Stack:** Vite 7、React 19、TypeScript 5.9、Tailwind CSS 3、Vitest、Testing Library、Recharts、GSAP、vite-plugin-pwa、Vercel

---

## 文件结构

新增：

- `src/lib/record-policy.ts`：按草稿实际日期判断保存后是否超限。
- `src/lib/record-policy.test.ts`：新增和编辑场景回归测试。
- `src/lib/ui-state.ts`：一天一次超限提醒状态。
- `src/lib/ui-state.test.ts`：提醒状态测试。
- `src/lib/storage.test.ts`：严格导入校验测试。
- `src/components/settings/DataDialog.tsx`：导入确认、错误、清空确认。
- `src/components/settings/reason-manager.test.ts`：原因规范化和恢复测试。
- `src/components/ui/modal.test.tsx`：Modal 语义和键盘测试。
- `src/test/setup.ts`：DOM 测试环境配置。
- `public/icon-192.png`
- `public/icon-512.png`
- `public/icon-maskable-512.png`
- `public/apple-touch-icon.png`

修改：

- `src/lib/stats.ts`、`src/lib/stats.test.ts`
- `src/lib/storage.ts`
- `src/models/smoke.ts`
- `src/state/smoke-store.tsx`
- `src/components/record/RecordModal.tsx`
- `src/components/record/ReasonSelector.tsx`
- `src/components/settings/ReasonManager.tsx`
- `src/components/settings/DataBackup.tsx`
- `src/components/ui/Modal.tsx`
- `src/components/ui/SegmentedControl.tsx`
- `src/components/layout/AppLayout.tsx`
- `src/features/today/TodayPage.tsx`
- `src/features/calendar/CalendarPage.tsx`
- `src/components/calendar/MonthCalendar.tsx`
- `src/features/stats/StatsPage.tsx`
- `src/app/App.tsx`
- `src/main.tsx`
- `vite.config.ts`
- `index.html`
- `public/manifest.webmanifest`
- `package.json`
- `docs/nicotine-counter-prd.md`

删除：

- `public/sw.js`，由 PWA 插件生成版本化 Service Worker。

### Task 1: 修复当前周期和等长对比

**Files:**
- Modify: `src/lib/stats.test.ts`
- Modify: `src/lib/stats.ts`
- Modify: `src/features/stats/StatsPage.tsx`

- [ ] **Step 1: 写失败测试**

新增测试：

```ts
it("excludes future weekdays from current-week averages and limit-day counts", () => {
  const now = new Date("2026-06-18T12:00:00+08:00");
  const range = getElapsedPeriodRange("week", settings, now);
  const summary = summarizeRange([], range, settings);

  expect(range.end).toEqual(endOfDay(now));
  expect(summary.days).toBe(4);
  expect(summary.achievedDays).toBe(4);
});

it("compares a current partial week with the same span of the previous week", () => {
  const ranges = getComparablePeriodRanges("week", settings, new Date("2026-06-18T12:00:00+08:00"));

  expect(rangeDays(ranges.current.start, ranges.current.end)).toHaveLength(4);
  expect(rangeDays(ranges.previous.start, ranges.previous.end)).toHaveLength(4);
});
```

并覆盖周日起始、月中、大小月、闰年和日视图相同钟点。

- [ ] **Step 2: 验证测试失败**

Run: `npm test -- src/lib/stats.test.ts`

Expected: FAIL，提示 `getElapsedPeriodRange` 或 `getComparablePeriodRanges` 未定义。

- [ ] **Step 3: 实现范围函数**

在 `stats.ts` 新增：

```ts
export function getElapsedPeriodRange(
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
): DateRange

export function getComparablePeriodRanges(
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
): { current: DateRange; previous: DateRange }
```

`buildTrendData` 保持完整展示范围；摘要、洞察和 StatsPage 的当前 / 上周期记录改用等长范围。

- [ ] **Step 4: 验证**

Run: `npm test -- src/lib/stats.test.ts`

Expected: PASS。

### Task 2: 严格 JSON 校验和导入摘要

**Files:**
- Create: `src/lib/storage.test.ts`
- Modify: `src/lib/storage.ts`
- Modify: `src/models/smoke.ts`

- [ ] **Step 1: 写失败测试**

覆盖：

```ts
expect(() => parseImportedJson(jsonWithInvalidTimestamp)).toThrow("记录时间格式无效");
expect(() => parseImportedJson(jsonWithDuplicateRecordIds)).toThrow("记录 ID 重复");
expect(() => parseImportedJson(jsonWithInvalidSettings)).toThrow("设置数据无效");
expect(() => parseImportedJson(jsonWithVersion2)).toThrow("暂不支持版本 2");
```

验证缺省 `appearance` 被规范化为 `light`，合法 V1 备份保持兼容。

- [ ] **Step 2: 验证测试失败**

Run: `npm test -- src/lib/storage.test.ts`

Expected: FAIL，当前宽松校验接受异常字段。

- [ ] **Step 3: 实现校验器**

新增字段级守卫：

```ts
function parseStorageSchema(value: unknown): StorageSchema
function parseSmokeRecord(value: unknown, index: number): SmokeRecord
function parseSmokeReason(value: unknown, index: number): SmokeReason
function parseUserSettings(value: unknown): UserSettings
```

`loadStorage` 和 `parseImportedJson` 统一调用 `parseStorageSchema`。未知版本拒绝，V1 缺省外观规范化。

- [ ] **Step 4: 验证**

Run: `npm test -- src/lib/storage.test.ts`

Expected: PASS。

### Task 3: 统一超限记录策略

**Files:**
- Create: `src/lib/record-policy.test.ts`
- Create: `src/lib/record-policy.ts`
- Modify: `src/components/record/RecordModal.tsx`
- Modify: `src/features/today/TodayPage.tsx`
- Modify: `src/features/calendar/CalendarPage.tsx`

- [ ] **Step 1: 写失败测试**

```ts
expect(getRecordDetailRequirement({
  records: fiveRecordsOnJune18,
  settings: enabledLimit5,
  draftTimestamp: "2026-06-18T20:00",
})).toMatchObject({ required: true, projectedCount: 6 });
```

覆盖编辑同日不重复计数、编辑跨日、限额关闭和历史日期。

- [ ] **Step 2: 验证测试失败**

Run: `npm test -- src/lib/record-policy.test.ts`

Expected: FAIL，模块不存在。

- [ ] **Step 3: 实现策略并接入 Modal**

RecordModal 新增：

```ts
records: SmokeRecord[]
settings: UserSettings
```

根据当前 `timestamp` 和 `record?.id` 动态计算 `requireDetails`，提交时再次调用策略。删除由 Today 传入的静态 `requireDetails`。

- [ ] **Step 4: 验证**

Run: `npm test -- src/lib/record-policy.test.ts src/lib/record-validation.test.ts`

Expected: PASS。

### Task 4: 原因管理闭环

**Files:**
- Create: `src/lib/reasons.test.ts`
- Create: `src/lib/reasons.ts`
- Modify: `src/state/smoke-store.tsx`
- Modify: `src/components/settings/ReasonManager.tsx`
- Modify: `src/components/record/ReasonSelector.tsx`
- Modify: `src/components/record/RecordModal.tsx`
- Modify: `src/features/profile/ProfilePage.tsx`

- [ ] **Step 1: 写失败测试**

覆盖：

```ts
expect(validateNewReason("压力大", allReasons)).toBe("该原因已存在。");
expect(validateNewReason("超过十二个字符的自定义原因", allReasons)).toContain("12");
expect(splitReasons(allReasons).custom.map((item) => item.label)).toContain("开会后");
```

- [ ] **Step 2: 验证测试失败**

Run: `npm test -- src/lib/reasons.test.ts`

Expected: FAIL，模块不存在。

- [ ] **Step 3: 实现原因工具和 Store 动作**

Store 增加：

```ts
allReasons: SmokeReason[]
restoreReason(id: string): void
addReason(label: string): string | undefined
```

`addReason` 返回错误文案。ReasonManager 显示可见和已隐藏两区。ReasonSelector 分为默认、长期自定义、最近自定义三行。

- [ ] **Step 4: 验证**

Run: `npm test -- src/lib/reasons.test.ts`

Expected: PASS。

### Task 5: 一天一次超限提醒

**Files:**
- Create: `src/lib/ui-state.test.ts`
- Create: `src/lib/ui-state.ts`
- Create: `src/components/today/OverLimitDialog.tsx`
- Modify: `src/features/today/TodayPage.tsx`

- [ ] **Step 1: 写失败测试**

```ts
expect(shouldShowOverLimitDialog({
  beforeCount: 5,
  afterCount: 6,
  limit: 5,
  dateKey: "2026-06-18",
  dismissedDateKey: undefined,
})).toBe(true);
```

覆盖未跨阈值、当天已关闭和删除后重新超限。

- [ ] **Step 2: 验证测试失败**

Run: `npm test -- src/lib/ui-state.test.ts`

Expected: FAIL，模块不存在。

- [ ] **Step 3: 实现 UI 状态**

使用 `smoke-record-ui-state-v1` 保存 `overLimitDismissedDateKey`。TodayPage 在新增成功后基于保存前后数量决定是否打开 `OverLimitDialog`。

- [ ] **Step 4: 验证**

Run: `npm test -- src/lib/ui-state.test.ts`

Expected: PASS。

### Task 6: Modal 和数据操作弹窗

**Files:**
- Modify: `package.json`
- Create: `src/test/setup.ts`
- Create: `src/components/ui/modal.test.tsx`
- Modify: `src/components/ui/Modal.tsx`
- Create: `src/components/settings/DataDialog.tsx`
- Modify: `src/components/settings/DataBackup.tsx`
- Modify: `src/components/ui/SegmentedControl.tsx`
- Modify: `src/components/layout/AppLayout.tsx`
- Modify: `vite.config.ts`

- [ ] **Step 1: 安装 DOM 测试依赖**

Run:

```bash
npm install -D @testing-library/react @testing-library/user-event jsdom
```

Expected: package-lock 更新成功。

- [ ] **Step 2: 写失败测试**

验证 Modal：

```ts
expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
await user.keyboard("{Escape}");
expect(onClose).toHaveBeenCalled();
```

并测试 Tab 循环、焦点恢复和 body 滚动恢复。

- [ ] **Step 3: 验证测试失败**

Run: `npm test -- src/components/ui/modal.test.tsx`

Expected: FAIL，当前 Modal 没有 dialog 语义和键盘行为。

- [ ] **Step 4: 实现 Modal 和 DataDialog**

Modal 增加 `closeOnBackdrop?: boolean`、`initialFocusRef?`，实现 Esc、焦点锁定、恢复和滚动锁定。

DataBackup 改为状态机：

```ts
type DataDialogState =
  | { type: "import"; data: StorageSchema; summary: ImportSummary }
  | { type: "error"; message: string }
  | { type: "clear" }
  | null
```

移除全部 `confirm()` 和 `alert()`。

SegmentedControl 改为 radio 语义，导航增加 `aria-current`。

- [ ] **Step 5: 验证**

Run: `npm test -- src/components/ui/modal.test.tsx`

Expected: PASS。

### Task 7: 相邻月份日期真实数据和自动切月

**Files:**
- Modify: `src/features/calendar/CalendarPage.test.ts`
- Modify: `src/features/calendar/CalendarPage.tsx`
- Modify: `src/components/calendar/MonthCalendar.tsx`

- [ ] **Step 1: 写失败测试**

新增纯辅助函数或组件测试，验证 42 格范围包含相邻月份，并且点击 `2026-07-01` 后月份切换到 7 月。

- [ ] **Step 2: 验证测试失败**

Run: `npm test -- src/features/calendar/CalendarPage.test.ts`

Expected: FAIL，当前统计范围仅自然月。

- [ ] **Step 3: 实现**

CalendarPage 使用与 MonthCalendar 相同的 `getCalendarGridRange(month, firstDayOfWeek)` 读取记录。相邻日期点击处理：

```ts
setSelectedDate(date);
if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) {
  setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
}
```

- [ ] **Step 4: 验证**

Run: `npm test -- src/features/calendar/CalendarPage.test.ts src/components/calendar/calendar-layout.test.ts`

Expected: PASS。

### Task 8: PWA 和路由代码拆分

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts`
- Modify: `src/app/App.tsx`
- Modify: `src/main.tsx`
- Modify: `index.html`
- Modify: `public/manifest.webmanifest`
- Delete: `public/sw.js`
- Create: PNG icon files

- [ ] **Step 1: 验证插件兼容版本**

Run:

```bash
npm view vite-plugin-pwa version peerDependencies
```

Expected: peerDependencies 包含当前 Vite 7。若不兼容，停止并咨询用户。

- [ ] **Step 2: 安装并配置**

Run:

```bash
npm install -D vite-plugin-pwa
```

配置 `VitePWA({ registerType: "prompt", manifest: ... })`，删除手工 Service Worker 注册。App 增加更新提示。

- [ ] **Step 3: 懒加载页面**

Today 同步加载，Calendar、Stats、Profile 使用 `lazy()` 和 `Suspense`。确保 Stats chunk 独立包含 Recharts。

- [ ] **Step 4: 生成 PNG 图标**

从现有 `public/icon.svg` 渲染 180、192、512 和 maskable 512 PNG，更新 manifest 和 apple touch icon。

- [ ] **Step 5: 构建验证**

Run: `npm run build`

Expected:

- 构建成功。
- `dist/manifest.webmanifest`、Service Worker 和 PNG 图标存在。
- 主入口 JS 不包含 Recharts。

### Task 9: Store 拆分和质量收尾

**Files:**
- Create: `src/state/smoke-store-context.ts`
- Modify: `src/state/smoke-store.tsx`
- Modify imports using `useSmokeStore`
- Modify: `docs/nicotine-counter-prd.md`

- [ ] **Step 1: 移出 Hook**

将 Context 类型、Context 和 `useSmokeStore` 移到独立文件，Provider 文件只导出组件。

- [ ] **Step 2: 更新 PRD**

将已完成的 V1.1 项目标记为已实现，并记录实际构建包体和验证结果。

- [ ] **Step 3: 全量验证**

Run:

```bash
npm test
npm run lint
npm run build
```

Expected:

- 所有测试通过。
- lint 0 error、0 warning。
- 构建成功。

### Task 10: 本地生产与浏览器验收

**Files:**
- No code changes unless verification reveals a regression.

- [ ] **Step 1: 启动生产预览**

Run: `npm run preview -- --port 4173`

- [ ] **Step 2: 手机与桌面验证**

检查 390x844 和 1440x1000：

- 普通新增。
- 超限必填。
- 编辑到其他日期。
- 原因新增、选择、隐藏和恢复。
- JSON 导入错误、覆盖确认和清空确认。
- 相邻月份日期切换。
- 数量 / 焦油统计。
- 明暗外观。
- 无横向溢出和控制台错误。

- [ ] **Step 3: 离线验证**

首次在线加载生产预览，确认 Service Worker 控制页面后切换离线并刷新，验证应用打开和本地记录操作。

### Task 11: Vercel Preview

**Files:**
- Create only if required: `vercel.json`

- [ ] **Step 1: 检查 Vercel 登录和项目状态**

Run:

```bash
vercel whoami
vercel project ls
```

如果未登录、存在多个团队 / 项目归属，停止并咨询用户。

- [ ] **Step 2: 创建 Preview**

Run: `vercel deploy`

记录 Preview URL，不直接发布 Production。

- [ ] **Step 3: Preview 验收**

重复 Task 10 的核心流程，检查部署 URL、manifest、Service Worker 和离线能力。

- [ ] **Step 4: 用户确认**

向用户提供 Preview URL 和验证结果。只有用户明确确认后才能执行 Production 发布。
