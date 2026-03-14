# Tech Challenge — Solutions

Three frontend engineering problems solved with JavaScript / React / TypeScript.

---

## Problem 1 — Three Ways to Sum to N

> Provide **3 unique implementations** of a function that returns the sum `1 + 2 + … + n`.

| Implementation | Approach | Time | Space |
|---|---|---|---|
| `sum_to_n_a` | Gauss closed-form formula `n*(n+1)/2` | O(1) | O(1) |
| `sum_to_n_b` | Iterative `for` loop | O(n) | O(1) |
| `sum_to_n_c` | Recursion `n + sum(n-1)` | O(n) | O(n) |

**Note:** `sum_to_n_c` is recursive — it demonstrates the pattern but will stack-overflow for very large `n` (documented in tests as a known trade-off).

### Run

```bash
cd test-1-three-ways-sum-to-n
npm install
npm test          # Jest — 21 tests across all 3 implementations
```

---

## Problem 2 — Fancy Form (Currency Swap)

> Build a currency swap form that lets a user exchange one token for another.

**Stack:** Vite · React 19 · TypeScript · CSS Modules (no UI library)

**Features:**
- Fetches live token prices from `interview.switcheo.com/prices.json`
- Token icons from [Switcheo token-icons](https://github.com/Switcheo/token-icons) with letter-avatar fallback
- Searchable token dropdown — each side excludes the token already selected on the other
- Real-time exchange rate + USD value display
- Input validation with inline error messages
- Swap-tokens button (reverses both sides instantly)
- Simulated 1.8 s loading state → success screen with auto-reset
- Fully responsive, dark theme

### Run

```bash
cd test-2-fancy-form
npm install
npm run dev       # Dev server → http://localhost:5173
npm run build     # Production build → dist/
```

---

## Problem 3 — Messy React

> Find all computational inefficiencies and anti-patterns in the given `WalletPage` component, then provide a refactored version.

**10 issues identified:**

| # | Severity | Issue |
|---|---|---|
| 1 | 🔴 Bug | `lhsPriority` used but never declared → `ReferenceError` at runtime |
| 2 | 🔴 Bug | `WalletBalance` interface missing `blockchain` field |
| 3 | 🔴 Bug | Filter logic inverted — shows zero/negative balances instead of positive |
| 4 | 🟡 Warning | `prices` in `useMemo` deps array but never read inside the memo |
| 5 | 🔴 Bug | `formattedBalances` computed but `sortedBalances` used in rows → `balance.formatted` is `undefined` |
| 6 | 🟡 Warning | `getPriority` accepts `any` — loses type safety |
| 7 | 🟡 Warning | Array index used as React `key` — breaks reconciliation on reorder/remove |
| 8 | 🔵 Info | `getPriority` re-created on every render — should be at module scope |
| 9 | 🔵 Info | `children` destructured from props but never rendered |
| 10 | 🟡 Warning | Sort comparator returns `undefined` for equal-priority items |

See [`SOLUTION.md`](test-3-messy-react/SOLUTION.md) for full analysis and the refactored code.

The interactive React app visualises all issues with code diffs and before/after comparison.

### Run

```bash
cd test-3-messy-react
npm install
npm run dev       # Dev server → http://localhost:5173
npm run build     # Production build → dist/
```

**Pages:**
- **Issues** — accordion list of all 10 problems with side-by-side before/after code snippets per issue
- **Before / After** — full-file split view with inline annotations (toggle: Split · Before only · After only)
