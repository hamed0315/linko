
import { cn } from "@/lib/utils";

export function Logo({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: { box: "w-7 h-7 text-sm", text: "text-lg" },
    md: { box: "w-9 h-9 text-base", text: "text-xl" },
    lg: { box: "w-12 h-12 text-xl", text: "text-2xl" },
  };
  const s = sizes[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold",
          s.box
        )}
      >
        L
      </div>
      <span className={cn("font-bold tracking-tight", s.text)}>Linko</span>
    </div>
  );
}
