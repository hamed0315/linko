
type Variant = "accent" | "soft" | "glass" | "danger";

export function ZhanetBadge({
  variant = "accent",
  children,
}: {
  variant?: Variant;
  children: React.ReactNode;
}) {
  let bg = "var(--z-accent)";
  let color = "#FFFFFF";
  let border = "none";

  if (variant === "soft") {
    bg = "var(--z-accent-soft)";
    color = "var(--z-accent)";
  } else if (variant === "glass") {
    bg = "rgba(0,0,0,0.55)";
    color = "#FFFFFF";
    border = "1px solid rgba(255,255,255,0.1)";
  } else if (variant === "danger") {
    bg = "rgba(239,68,68,0.15)";
    color = "var(--z-danger)";
  }

  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold"
      style={{
        background: bg,
        color,
        border,
        backdropFilter: variant === "glass" ? "blur(10px)" : undefined,
      }}
    >
      {children}
    </span>
  );
}
