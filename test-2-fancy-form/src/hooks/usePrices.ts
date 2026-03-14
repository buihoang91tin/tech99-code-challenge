import { useState, useEffect } from 'react';

export interface TokenPrice {
  currency: string;
  date: string;
  price: number;
}

export interface PriceMap {
  [currency: string]: number;
}

interface UsePricesResult {
  prices: PriceMap;
  tokens: string[];
  loading: boolean;
  error: string | null;
}

const PRICES_URL = 'https://interview.switcheo.com/prices.json';

/** Runtime guard: ensures an item from the API is a well-formed TokenPrice. */
function isValidTokenPrice(item: unknown): item is TokenPrice {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof (item as Record<string, unknown>).currency === 'string' &&
    (item as Record<string, unknown>).currency !== '' &&
    typeof (item as Record<string, unknown>).price === 'number' &&
    isFinite((item as Record<string, unknown>).price as number) &&
    ((item as Record<string, unknown>).price as number) > 0
  );
}

export function usePrices(): UsePricesResult {
  const [prices, setPrices] = useState<PriceMap>({});
  const [tokens, setTokens] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // AbortController prevents state updates on an unmounted component
    const controller = new AbortController();

    fetch(PRICES_URL, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch prices (HTTP ${res.status})`);
        return res.json() as Promise<unknown>;
      })
      .then((raw) => {
        if (!Array.isArray(raw)) throw new Error('Unexpected response format');

        // Keep only the latest price per currency (data may have duplicates)
        const map: PriceMap = {};
        for (const item of raw) {
          if (isValidTokenPrice(item)) {
            map[item.currency] = item.price;
          }
        }
        setPrices(map);
        setTokens(Object.keys(map).sort());
      })
      .catch((err: Error) => {
        // Ignore abort errors — they are intentional on component unmount
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { prices, tokens, loading, error };
}
