import type { PropsWithChildren } from "react";

type ChartFrameProps = PropsWithChildren<{
  title: string;
  description: string;
}>;

export function ChartFrame({ title, description, children }: ChartFrameProps) {
  return (
    <div className="motion-card rounded-lg border border-app-line bg-white p-4 shadow-hairline">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-app-ink">{title}</h3>
        <p className="mt-1 text-sm text-app-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
