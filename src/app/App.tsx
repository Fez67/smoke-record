import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { MetricCard } from "../components/ui/MetricCard";
import { buildInsights, buildReasonRank, getPeriodRange, recordsInRange } from "../lib/stats";
import type { AppRoute } from "./routes";
import { useSmokeStore } from "../state/smoke-store-context";
import { TodayPage } from "../features/today/TodayPage";
import { PwaUpdatePrompt } from "../components/pwa/PwaUpdatePrompt";

const StatsPage = lazy(() => import("../features/stats/StatsPage").then((module) => ({ default: module.StatsPage })));
const CalendarPage = lazy(() =>
  import("../features/calendar/CalendarPage").then((module) => ({ default: module.CalendarPage })),
);
const ProfilePage = lazy(() =>
  import("../features/profile/ProfilePage").then((module) => ({ default: module.ProfilePage })),
);

const routeIds: AppRoute[] = ["today", "stats", "calendar", "profile"];

function getRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace("#", "");
  return routeIds.includes(hash as AppRoute) ? (hash as AppRoute) : "today";
}

function renderRoute(route: AppRoute) {
  if (route === "stats") return <StatsPage />;
  if (route === "calendar") return <CalendarPage />;
  if (route === "profile") return <ProfilePage />;
  return <TodayPage />;
}

function DesktopAside() {
  const store = useSmokeStore();
  const todayRange = useMemo(() => getPeriodRange("day", store.data.settings), [store.data.settings]);
  const weekRange = useMemo(() => getPeriodRange("week", store.data.settings), [store.data.settings]);
  const todayRecords = useMemo(() => recordsInRange(store.records, todayRange), [store.records, todayRange]);
  const weekRecords = useMemo(() => recordsInRange(store.records, weekRange), [store.records, weekRange]);
  const topReason = buildReasonRank(weekRecords)[0];
  const insights = buildInsights(store.records, "week", store.data.settings).slice(0, 3);
  const dailyLimit = store.data.settings.targetEnabled ? store.data.settings.dailyTarget : undefined;
  const remaining = dailyLimit === undefined ? undefined : dailyLimit - todayRecords.length;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-app-muted">摘要</p>
        <h2 className="mt-2 text-xl font-semibold text-app-ink">今日与本周</h2>
      </div>
      <MetricCard label="今日已抽" value={todayRecords.length} helper="来自当前浏览器本地记录" />
      {dailyLimit !== undefined ? (
        <MetricCard
          label="今日限额"
          value={dailyLimit}
          helper={remaining !== undefined && remaining >= 0 ? `还可记录 ${remaining} 次` : `已超出 ${Math.abs(remaining ?? 0)} 次`}
          tone={remaining !== undefined && remaining < 0 ? "warn" : "good"}
        />
      ) : null}
      <MetricCard label="本周总数" value={weekRecords.length} helper="按设置中的周起始日计算" />
      <MetricCard label="本周高频原因" value={topReason?.label || "暂无"} helper={topReason ? `${topReason.count} 次 · ${topReason.percent}%` : "记录后生成"} />
      <Card>
        <h3 className="text-base font-semibold text-app-ink">本周洞察</h3>
        <div className="mt-3 space-y-2">
          {insights.map((insight) => (
            <p key={insight} className="rounded-lg bg-app-soft px-3 py-2 text-sm leading-6 text-app-ink">
              {insight}
            </p>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function App() {
  const store = useSmokeStore();
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromHash());

  useEffect(() => {
    const onHashChange = () => setRoute(getRouteFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function handleRouteChange(nextRoute: AppRoute) {
    setRoute(nextRoute);
    window.location.hash = nextRoute;
  }

  return (
    <AppLayout activeRoute={route} onRouteChange={handleRouteChange} aside={<DesktopAside />}>
      {store.storageMessage ? (
        <div className="motion-card mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>{store.storageMessage}</span>
          <Button variant="ghost" className="h-8 w-8 p-0 text-amber-900" onClick={store.dismissStorageMessage} aria-label="关闭提示">
            <X size={16} />
          </Button>
        </div>
      ) : null}
      <Suspense
        fallback={
          <div className="motion-card flex min-h-64 items-center justify-center rounded-lg border border-app-line bg-white text-sm font-semibold text-app-muted">
            正在加载…
          </div>
        }
      >
        {renderRoute(route)}
      </Suspense>
      <PwaUpdatePrompt />
    </AppLayout>
  );
}
