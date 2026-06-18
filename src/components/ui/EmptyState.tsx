import type { PropsWithChildren } from "react";

export function EmptyState({ children }: PropsWithChildren) {
  return (
    <div className="rounded-lg border border-dashed border-app-line bg-white/70 px-4 py-8 text-center text-sm text-app-muted">
      {children}
    </div>
  );
}
