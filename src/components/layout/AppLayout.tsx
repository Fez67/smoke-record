import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { AppRoute } from "../../app/routes";
import { routes } from "../../app/routes";
import { Button } from "../ui/Button";

type AppLayoutProps = {
  activeRoute: AppRoute;
  onRouteChange: (route: AppRoute) => void;
  children: ReactNode;
  aside?: ReactNode;
};

export function AppLayout({ activeRoute, onRouteChange, children, aside }: AppLayoutProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          if (context.conditions?.reduceMotion) return;
          gsap.from(".motion-card", {
            y: 10,
            autoAlpha: 0,
            duration: 0.32,
            ease: "power2.out",
            stagger: 0.045,
          });
        },
      );
      return () => mm.revert();
    },
    { scope: contentRef, dependencies: [activeRoute], revertOnUpdate: true },
  );

  return (
    <div className="min-h-screen pb-24 md:grid md:grid-cols-[224px_minmax(0,1fr)] md:pb-0 xl:grid-cols-[224px_minmax(0,1fr)_340px]">
      <aside className="sticky top-0 hidden h-screen border-r border-app-line bg-white/82 p-4 backdrop-blur md:block">
        <div className="mb-8 px-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-app-muted">尼古丁计数器</p>
          <h1 className="mt-2 text-2xl font-semibold text-app-ink">烟量记录</h1>
        </div>
        <nav className="space-y-1" aria-label="主导航">
          {routes.map((route) => {
            const Icon = route.icon;
            const active = route.id === activeRoute;
            return (
              <button
                key={route.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onRouteChange(route.id)}
                className={[
                  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold transition",
                  active ? "bg-app-teal text-white" : "text-app-muted hover:bg-app-soft hover:text-app-ink",
                ].join(" ")}
              >
                <Icon size={18} />
                {route.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main ref={contentRef} className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 md:py-8 xl:max-w-6xl">
        {children}
      </main>

      <aside className="sticky top-0 hidden h-screen overflow-y-auto border-l border-app-line bg-white/62 p-5 backdrop-blur xl:block">
        {aside}
      </aside>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-app-line bg-white/90 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_35px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
        <div className="grid grid-cols-4 gap-1">
          {routes.map((route) => {
            const Icon = route.icon;
            const active = route.id === activeRoute;
            return (
              <button
                key={route.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onRouteChange(route.id)}
                className={[
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold transition",
                  active ? "bg-app-soft text-app-teal" : "text-app-muted",
                ].join(" ")}
              >
                <Icon size={20} />
                {route.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="fixed bottom-24 right-4 z-30 md:hidden">
        <Button variant="primary" className="hidden" aria-hidden="true">
          占位
        </Button>
      </div>
    </div>
  );
}
