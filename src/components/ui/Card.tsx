import type { HTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={`rounded-card border border-borderDefault bg-cardWhite p-4 shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
