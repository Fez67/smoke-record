import { BarChart3, CalendarDays, CircleUserRound, Home } from "lucide-react";

export type AppRoute = "today" | "stats" | "calendar" | "profile";

export const routes: Array<{
  id: AppRoute;
  label: string;
  icon: typeof Home;
}> = [
  { id: "today", label: "今日", icon: Home },
  { id: "calendar", label: "日历", icon: CalendarDays },
  { id: "stats", label: "统计", icon: BarChart3 },
  { id: "profile", label: "我的", icon: CircleUserRound },
];
