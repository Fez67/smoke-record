import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    fullWidth?: boolean;
  }
>;

const variants: Record<ButtonVariant, string> = {
  primary: "bg-app-teal text-white hover:bg-teal-800 focus-visible:outline-app-teal",
  secondary:
    "border border-app-line bg-white text-app-ink hover:border-teal-200 hover:bg-app-soft focus-visible:outline-app-teal",
  ghost: "text-app-muted hover:bg-app-soft hover:text-app-ink focus-visible:outline-app-teal",
  danger: "border border-red-200 bg-red-50 text-app-red hover:bg-red-100 focus-visible:outline-app-red",
};

export function Button({
  children,
  variant = "secondary",
  fullWidth,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
