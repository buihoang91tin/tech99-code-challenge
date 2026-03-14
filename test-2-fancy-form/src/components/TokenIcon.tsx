import { useState } from 'react';

const BASE_URL =
  'https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens';

interface TokenIconProps {
  currency: string;
  size?: number;
  className?: string;
}

export function TokenIcon({ currency, size = 28, className }: TokenIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    // Fallback: colored circle with first letter
    return (
      <span
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: '50%',
          background: `hsl(${hashColor(currency)}, 60%, 35%)`,
          color: '#fff',
          fontSize: size * 0.42,
          fontWeight: 700,
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        {currency.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      className={className}
      src={`${BASE_URL}/${encodeURIComponent(currency)}.svg`}
      alt={currency}
      width={size}
      height={size}
      style={{ borderRadius: '50%', flexShrink: 0 }}
      onError={() => setFailed(true)}
    />
  );
}

function hashColor(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0xffff;
  return h % 360;
}
