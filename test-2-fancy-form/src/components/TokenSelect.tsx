import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { TokenIcon } from './TokenIcon';
import styles from './TokenSelect.module.css';

interface TokenSelectProps {
  value: string;
  tokens: string[];
  onChange: (token: string) => void;
  disabled?: boolean;
  exclude?: string;
}

export function TokenSelect({ value, tokens, onChange, disabled, exclude }: TokenSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Memoised to avoid re-filtering on every render unrelated to search/tokens
  const filtered = useMemo(
    () => tokens.filter(
      (t) => t !== exclude && t.toLowerCase().includes(search.toLowerCase()),
    ),
    [tokens, exclude, search],
  );

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = useCallback((token: string) => {
    onChange(token);
    setOpen(false);
    setSearch('');
  }, [onChange]);

  const dropdownId = 'token-select-dropdown';

  return (
    <div ref={ref} className={styles.wrapper}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? dropdownId : undefined}
      >
        {value ? (
          <>
            <TokenIcon currency={value} size={24} />
            <span className={styles.triggerLabel}>{value}</span>
          </>
        ) : (
          <span className={styles.placeholder}>Select token</span>
        )}
        <svg
          className={`${styles.chevron} ${open ? styles.open : ''}`}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className={styles.dropdown} id={dropdownId}>
          <div className={styles.searchWrap}>
            <svg viewBox="0 0 16 16" fill="none" className={styles.searchIcon} aria-hidden="true">
              <circle cx="6.5" cy="6.5" r="4" stroke="currentColor" strokeWidth="1.3" />
              <path d="M10 10l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              ref={inputRef}
              className={styles.searchInput}
              placeholder="Search token…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search token"
              maxLength={20}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <ul className={styles.list} role="listbox" aria-label="Token list">
            {filtered.length === 0 && (
              <li className={styles.empty} role="option" aria-disabled="true">No tokens found</li>
            )}
            {filtered.map((token) => (
              <li key={token} role="option" aria-selected={token === value}>
                <button
                  type="button"
                  className={`${styles.option} ${token === value ? styles.active : ''}`}
                  onClick={() => select(token)}
                >
                  <TokenIcon currency={token} size={22} />
                  <span>{token}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
