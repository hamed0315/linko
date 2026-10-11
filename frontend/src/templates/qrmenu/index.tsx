
import './tokens.css';
import type { AccentName } from './types';

const HEX_TO_ACCENT: Record<string, AccentName> = {
  '#E27442': 'orange',
  '#D4A056': 'gold',
  '#C25450': 'wine',
  '#C77B94': 'rose',
  '#8B7AB8': 'purple',
  '#5B8FB9': 'blue',
  '#7A9A65': 'green',
  '#A8A29E': 'slate',
};

export function QRMenuShell({
  accentColor,
  children,
}: {
  accentColor?: string;
  children: React.ReactNode;
}) {
  const accent = accentColor
    ? HEX_TO_ACCENT[accentColor.toUpperCase()] ?? 'orange'
    : 'orange';

  return (
    <div className="qrmenu-shell" data-accent={accent}>
      <div className="ambient" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
