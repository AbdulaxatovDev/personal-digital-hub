import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-medium transition-colors",
        variant === "default" && "bg-indigo-500/20 text-indigo-300",
        variant === "secondary" && "bg-zinc-700/50 text-zinc-300",
        variant === "outline" && "border border-zinc-700 text-zinc-400",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
