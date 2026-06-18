import type { HTMLAttributes, PropsWithChildren } from "react";

type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <section
      className={[
        "motion-card rounded-lg border border-app-line bg-white/90 p-4 shadow-hairline backdrop-blur sm:p-5",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </section>
  );
}
