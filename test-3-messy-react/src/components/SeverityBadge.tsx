const CONFIG = {
  error:   { label: 'Bug',     color: '#ff7b72', bg: 'rgba(255,123,114,0.12)', icon: '✕' },
  warning: { label: 'Warning', color: '#e3b341', bg: 'rgba(227,179,65,0.12)',  icon: '⚠' },
  info:    { label: 'Info',    color: '#58a6ff', bg: 'rgba(88,166,255,0.12)',  icon: 'ℹ' },
} as const;

type Severity = keyof typeof CONFIG;

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, color, bg, icon } = CONFIG[severity];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '2px 9px', borderRadius: 20,
      background: bg, color, border: `1px solid ${color}33`,
      fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
    }}>
      <span style={{ fontSize: 10 }}>{icon}</span>
      {label}
    </span>
  );
}
