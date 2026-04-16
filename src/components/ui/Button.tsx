import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex min-h-touch min-w-touch items-center justify-center gap-2 rounded-button px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryBlue disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-primaryBlue text-white shadow-card hover:bg-primaryBlue/90 focus-visible:outline-primaryBlue",
  secondary:
    "border border-borderDefault bg-cardWhite text-textPrimary shadow-card hover:bg-surfaceWhite",
  ghost: "text-primaryBlue hover:bg-primaryBlue/10",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
