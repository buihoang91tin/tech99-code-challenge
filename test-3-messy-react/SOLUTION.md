# Problem 3 – Messy React: Issues & Refactor

## Issues Found

### 1. `lhsPriority` is undefined (runtime crash)
```tsx
// BUG: `lhsPriority` was never declared — `balancePriority` was computed but unused
const balancePriority = getPriority(balance.blockchain);
if (lhsPriority > -99) { ... }   // ← ReferenceError
```
**Fix:** rename `lhsPriority` → `balancePriority`.

---

### 2. `WalletBalance` is missing the `blockchain` field
`getPriority(balance.blockchain)` is called, but `blockchain` is not declared in the
`WalletBalance` interface, so TypeScript cannot type-check it and `any` leaks into
runtime logic.

**Fix:** Add `blockchain: string` to the interface.

---

### 3. Filter logic is semantically inverted — wrong balances are shown
```tsx
if (balance.amount <= 0) return true;   // shows zero / negative balances
```
A wallet page should show balances that **have** funds, i.e. `balance.amount > 0`.

**Fix:** `balance.amount > 0`.

---

### 4. `useMemo` dependency array includes `prices`, but `prices` is never used inside the memo
```tsx
const sortedBalances = useMemo(() => { /* never reads `prices` */ }, [balances, prices]);
```
This causes unnecessary re-computations every time `prices` changes for no reason.

**Fix:** Remove `prices` from the dependency array.

---

### 5. `formattedBalances` is computed but never used
```tsx
const formattedBalances = sortedBalances.map(...)   // computed
// then:
const rows = sortedBalances.map(...)                // sortedBalances is used instead
```
`formattedBalances` is wasted work and `balance.formatted` is `undefined` in `rows`
(because `rows` maps over `sortedBalances`, not `formattedBalances`).

**Fix:** Map `rows` over `formattedBalances` (or merge both `.map()` calls into one).

---

### 6. `getPriority` takes `any` — lose type safety
```tsx
const getPriority = (blockchain: any): number => { ... }
```
**Fix:** Use a specific union type, or at minimum `string`.

---

### 7. `index` used as `key` in list — React anti-pattern
```tsx
<WalletRow key={index} ... />
```
Using the array index as key causes incorrect reconciliation when items are added,
removed, or reordered.

**Fix:** Use `balance.currency` (a stable, unique identifier).

---

### 8. `getPriority` is needlessly re-created on every render
Being defined inside the component with no memoization means a new function reference
is created on every render.  It doesn't close over any state, so it belongs outside the
component entirely.

**Fix:** Move `getPriority` to module scope.

---

### 9. `children` is destructured but never rendered
```tsx
const { children, ...rest } = props;
// `children` is never used
```
If `children` is intentionally ignored, there is no need to list it separately; if it
should be rendered, it is missing from the JSX.

---

### 10. Sort comparator doesn't handle equal priorities (missing `return 0`)
When `leftPriority === rightPriority` the comparator returns `undefined` (implicit),
which is technically invalid for `Array.prototype.sort`.

**Fix:** Add an `else { return 0; }` branch.

---

## Refactored Code

```tsx
import React, { useMemo } from 'react';
import { BoxProps } from '@mui/material';  // or wherever Box comes from

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string;   // ← added
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

// ── Moved outside component — no closure over state ───────────────────────
const BLOCKCHAIN_PRIORITY: Record<string, number> = {
  Osmosis:  100,
  Ethereum:  50,
  Arbitrum:  30,
  Zilliqa:   20,
  Neo:       20,
};

function getPriority(blockchain: string): number {
  return BLOCKCHAIN_PRIORITY[blockchain] ?? -99;
}

// ─────────────────────────────────────────────────────────────────────────
interface Props extends BoxProps {}

const WalletPage: React.FC<Props> = (props: Props) => {
  const { ...rest } = props;          // `children` removed — not rendered
  const balances = useWalletBalances();
  const prices = usePrices();

  const sortedBalances = useMemo((): FormattedWalletBalance[] => {
    return balances
      .filter((balance: WalletBalance) => {
        const priority = getPriority(balance.blockchain);
        // Only show blockchains with a known priority AND a positive balance
        return priority > -99 && balance.amount > 0;  // ← fixed filter logic
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        const leftPriority  = getPriority(lhs.blockchain);
        const rightPriority = getPriority(rhs.blockchain);
        return rightPriority - leftPriority;  // descending; returns 0 when equal
      })
      .map((balance: WalletBalance): FormattedWalletBalance => ({
        ...balance,
        formatted: balance.amount.toFixed(2),   // merged with formattedBalances map
      }));
  }, [balances]);   // ← `prices` removed from deps (not used here)

  const rows = sortedBalances.map((balance: FormattedWalletBalance) => {
    const usdValue = (prices[balance.currency] ?? 0) * balance.amount;
    return (
      <WalletRow
        className={classes.row}
        key={balance.currency}      // ← stable key instead of index
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.formatted}
      />
    );
  });

  return <div {...rest}>{rows}</div>;
};
```

### Summary of changes
| # | Issue | Fix |
|---|-------|-----|
| 1 | `lhsPriority` undefined | renamed → `balancePriority` |
| 2 | `blockchain` missing from interface | added `blockchain: string` |
| 3 | Filter shows zero/negative balances | changed `<= 0` → `> 0` |
| 4 | `prices` in useMemo deps but unused | removed from deps array |
| 5 | `formattedBalances` computed, never consumed | merged into sorted pipeline |
| 6 | `getPriority` accepts `any` | typed as `string` |
| 7 | `index` as React key | changed to `balance.currency` |
| 8 | `getPriority` re-created every render | moved to module scope |
| 9 | `children` destructured but unused | removed |
| 10 | Sort returns `undefined` for equal items | `return rightPriority - leftPriority` |
