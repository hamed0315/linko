
import { Star } from "lucide-react";

export function ZhanetRating({
  value,
  count,
  size = "sm",
  light = false,
}: {
  value: number;
  count?: number;
  size?: "sm" | "md";
  light?: boolean;
}) {
  const isSmall = size === "sm";
  return (
    <div className="flex items-center gap-1.5">
      <Star
        size={isSmall ? 13 : 16}
        fill="var(--z-accent)"
        stroke="var(--z-accent)"
        strokeWidth={1.5}
      />
      <span
        className={`font-bold zhanet-num ${isSmall ? "text-[12px]" : "text-[14px]"}`}
        style={{ color: light ? "#FFFFFF" : "var(--z-fg-primary)" }}
      >
        {value.toLocaleString("fa-IR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })}
      </span>
      {typeof count === "number" && (
        <span
          className={`zhanet-num ${isSmall ? "text-[10px]" : "text-[12px]"}`}
          style={{
            color: light ? "rgba(255,255,255,0.7)" : "var(--z-fg-muted)",
          }}
        >
          ({count.toLocaleString("fa-IR")})
        </span>
      )}
    </div>
  );
}
