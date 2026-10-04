
export function ZhanetChip({
  active = false,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 h-9 px-4 rounded-full text-[13px] font-semibold transition-transform active:scale-95 whitespace-nowrap"
      style={{
        background: active
          ? "var(--z-accent)"
          : "var(--z-surface-elevated)",
        color: active ? "#FFFFFF" : "var(--z-fg-secondary)",
        border: active
          ? "1px solid var(--z-accent)"
          : "1px solid var(--z-border)",
      }}
    >
      {children}
    </button>
  );
}
