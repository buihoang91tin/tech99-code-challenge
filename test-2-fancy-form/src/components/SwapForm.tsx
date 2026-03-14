import { useState, useMemo, useCallback } from 'react';
import { usePrices } from '../hooks/usePrices';
import { TokenSelect } from './TokenSelect';
import { TokenIcon } from './TokenIcon';
import { formatAmount, formatUSD } from '../utils/format';
import styles from './SwapForm.module.css';

type SwapStatus = 'idle' | 'loading' | 'success' | 'error';

export function SwapForm() {
  const { prices, tokens, loading: pricesLoading, error: pricesError } = usePrices();

  const [fromToken, setFromToken] = useState('');
  const [toToken, setToToken] = useState('');
  const [fromAmount, setFromAmount] = useState('');
  const [status, setStatus] = useState<SwapStatus>('idle');
  const [touched, setTouched] = useState(false);

  // ── Derived values ──────────────────────────────────────────────────────
  const fromPrice = fromToken ? prices[fromToken] : undefined;
  const toPrice = toToken ? prices[toToken] : undefined;

  const toAmount = useMemo(() => {
    const amt = parseFloat(fromAmount);
    if (!amt || !fromPrice || !toPrice) return '';
    return formatAmount((amt * fromPrice) / toPrice);
  }, [fromAmount, fromPrice, toPrice]);

  const fromUSD = useMemo(() => {
    const amt = parseFloat(fromAmount);
    if (!amt || !fromPrice) return null;
    return formatUSD(amt * fromPrice);
  }, [fromAmount, fromPrice]);

  // ── Validation ─────────────────────────────────────────────────────────
  const errors = useMemo(() => {
    const errs: string[] = [];
    if (!fromToken) errs.push('Select a token to send.');
    if (!toToken) errs.push('Select a token to receive.');
    if (fromToken && toToken && fromToken === toToken)
      errs.push('From and To tokens must be different.');
    const amt = parseFloat(fromAmount);
    if (!fromAmount || isNaN(amt) || amt <= 0) errs.push('Enter a valid amount greater than 0.');
    return errs;
  }, [fromToken, toToken, fromAmount]);

  const isValid = errors.length === 0;
  const exchangeRate =
    fromPrice && toPrice ? formatAmount(fromPrice / toPrice, 8) : null;

  // ── Handlers ───────────────────────────────────────────────────────────
  const handleSwapTokens = useCallback(() => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
  }, [fromToken, toToken, toAmount]);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;

    setStatus('loading');
    // Simulate backend call
    await new Promise((res) => setTimeout(res, 1800));
    setStatus('success');

    // Reset form after 2.5 s
    await new Promise((res) => setTimeout(res, 2500));
    setStatus('idle');
    setFromAmount('');
    setTouched(false);
  }, [isValid]);

  const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    // Allow: empty, digits, one decimal point, up to 18 chars total
    // Reject leading zeros like "007" but allow "0" and "0.5"
    if (v === '' || /^(0|[1-9]\d*)(\.\d*)?$|^0?\.\d*$/.test(v)) {
      if (v.length <= 18) setFromAmount(v);
    }
  }, []);

  // ── Render ────────────────────────────────────────────────────────────
  if (pricesLoading) {
    return (
      <div className={styles.card}>
        <div className={styles.loadingState}>
          <div className={styles.spinner} />
          <p>Loading token prices…</p>
        </div>
      </div>
    );
  }

  if (pricesError) {
    return (
      <div className={styles.card}>
        <div className={styles.errorState}>
          <span className={styles.errorIcon}>⚠</span>
          <p>Failed to load prices. Please try again later.</p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className={styles.card}>
        <div className={styles.successState}>
          <div className={styles.successIcon}>
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="rgba(34,197,94,0.15)" stroke="#22c55e" strokeWidth="1.5" />
              <path d="M8 12l3 3 5-5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h3>Swap Successful!</h3>
          <p>
            {fromAmount} {fromToken} → {toAmount} {toToken}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={handleSubmit} noValidate>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Swap</h1>
        <p className={styles.subtitle}>Exchange tokens instantly</p>
      </div>

      {/* From field */}
      <div className={styles.field}>
        <label className={styles.label}>You send</label>
        <div className={styles.inputRow}>
          <input
            className={styles.amountInput}
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={fromAmount}
            onChange={handleAmountChange}
            disabled={status === 'loading'}
          />
          <TokenSelect
            value={fromToken}
            tokens={tokens}
            onChange={setFromToken}
            exclude={toToken}
            disabled={status === 'loading'}
          />
        </div>
        {fromUSD && (
          <p className={styles.usdHint}>≈ {fromUSD}</p>
        )}
        {fromPrice && fromToken && (
          <p className={styles.priceHint}>
            1 {fromToken} = {formatUSD(fromPrice)}
          </p>
        )}
      </div>

      {/* Swap button */}
      <div className={styles.swapDivider}>
        <div className={styles.dividerLine} />
        <button
          type="button"
          className={styles.swapToggle}
          onClick={handleSwapTokens}
          disabled={status === 'loading' || (!fromToken && !toToken)}
          title="Swap tokens"
        >
          <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
            <path
              d="M7 4l-3 3 3 3M13 16l3-3-3-3M4 7h12M4 13h12"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className={styles.dividerLine} />
      </div>

      {/* To field */}
      <div className={styles.field}>
        <label className={styles.label}>You receive</label>
        <div className={styles.inputRow}>
          <div className={styles.outputAmount}>
            {toAmount || <span className={styles.placeholder}>0.00</span>}
          </div>
          <TokenSelect
            value={toToken}
            tokens={tokens}
            onChange={setToToken}
            exclude={fromToken}
            disabled={status === 'loading'}
          />
        </div>
        {toPrice && toToken && (
          <p className={styles.priceHint}>
            1 {toToken} = {formatUSD(toPrice)}
          </p>
        )}
      </div>

      {/* Exchange rate */}
      {exchangeRate && fromToken && toToken && (
        <div className={styles.rateRow}>
          <TokenIcon currency={fromToken} size={16} />
          <span className={styles.rateText}>
            1 {fromToken} = {exchangeRate} {toToken}
          </span>
          <TokenIcon currency={toToken} size={16} />
        </div>
      )}

      {/* Validation errors */}
      {touched && errors.length > 0 && (
        <ul className={styles.errorList}>
          {errors.map((e) => (
            <li key={e} className={styles.errorItem}>
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
                <circle cx="8" cy="8" r="6" stroke="var(--error)" strokeWidth="1.3" />
                <path d="M8 5v3.5M8 11v.1" stroke="var(--error)" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              {e}
            </li>
          ))}
        </ul>
      )}

      {/* Submit */}
      {/* onClick sets touched so errors show immediately on first click */}
      <button
        type="submit"
        className={`${styles.submitBtn} ${status === 'loading' ? styles.loading : ''}`}
        disabled={status === 'loading'}
        onClick={() => setTouched(true)}
        aria-label="Confirm swap"
      >
        {status === 'loading' ? (
          <span className={styles.btnContent}>
            <span className={styles.btnSpinner} />
            Swapping…
          </span>
        ) : (
          <span className={styles.btnContent}>Swap Now</span>
        )}
      </button>
    </form>
  );
}
