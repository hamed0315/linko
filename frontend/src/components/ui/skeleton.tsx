
"use client";

import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-xl animate-pulse", className)}
      style={{ background: "var(--border)" }}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div
      className="rounded-3xl p-5 space-y-3"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function SkeletonKPI() {
  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <Skeleton className="w-10 h-10 rounded-xl" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-6 w-12" />
    </div>
  );
}
