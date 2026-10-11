
export function NeonText({
  children,
  size = 20,
}: {
  children: React.ReactNode;
  size?: number;
}) {
  return (
    <span
      style={{
        fontFamily: 'Vazirmatn, system-ui, sans-serif',
        fontWeight: 900,
        fontSize: size,
        letterSpacing: '-0.02em',
        color: '#FFFFFF',
        textShadow:
          '0 0 6px rgba(255,255,255,0.9), 0 0 16px rgba(255,255,255,0.6), 0 0 30px rgba(255,255,255,0.35)',
        lineHeight: 1.15,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: 'block',
      }}
    >
      {children}
    </span>
  );
}
