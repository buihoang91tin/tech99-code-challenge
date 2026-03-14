export interface Prevention {
  tool: string;   // e.g. "ESLint", "TypeScript", "Unit Test"
  rule?: string;  // e.g. "react-hooks/exhaustive-deps"
  tip: string;
}

export interface Issue {
  id: number;
  severity: 'error' | 'warning' | 'info';
  title: string;
  description: string;
  badCode: string;
  goodCode: string;
  explanation: string;
  prevention: Prevention;
}

export const ISSUES: Issue[] = [
  {
    id: 1,
    severity: 'error',
    title: '`lhsPriority` is never declared — ReferenceError at runtime',
    description:
      'The filter callback computes `balancePriority` but immediately references the undeclared variable `lhsPriority`. This crashes at runtime.',
    badCode: `const balancePriority = getPriority(balance.blockchain);
if (lhsPriority > -99) {   // ← ReferenceError: lhsPriority is not defined
  if (balance.amount <= 0) {
    return true;
  }
}`,
    goodCode: `const balancePriority = getPriority(balance.blockchain);
if (balancePriority > -99) {   // ← use the declared variable
  if (balance.amount > 0) {
    return true;
  }
}`,
    explanation:
      'Rename `lhsPriority` → `balancePriority` to use the variable that was actually computed.',
    prevention: {
      tool: 'ESLint + TypeScript',
      rule: 'no-undef / strict: true',
      tip: 'ESLint\'s `no-undef` rule flags references to undeclared variables immediately. Enabling `strict: true` in `tsconfig.json` makes TypeScript refuse to compile when an identifier cannot be resolved, catching this before the code ever runs.',
    },
  },
  {
    id: 2,
    severity: 'error',
    title: '`WalletBalance` is missing the `blockchain` field',
    description:
      '`getPriority(balance.blockchain)` is called on a `WalletBalance` object, but the interface does not declare a `blockchain` property. TypeScript cannot type-check this, and `blockchain` is effectively typed as `any`.',
    badCode: `interface WalletBalance {
  currency: string;
  amount: number;
  // ← missing: blockchain
}`,
    goodCode: `interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string;   // ← added
}`,
    explanation:
      'Add `blockchain: string` to the interface so TypeScript can enforce its usage correctly.',
    prevention: {
      tool: 'TypeScript',
      rule: 'noImplicitAny / strict: true',
      tip: 'With `noImplicitAny` (included in `strict: true`), TypeScript raises an error when accessing a property that does not exist on a typed interface. Keeping interfaces up-to-date with the actual data shape makes these mismatches impossible to miss at compile time.',
    },
  },
  {
    id: 3,
    severity: 'error',
    title: 'Filter logic is inverted — shows zero/negative balances',
    description:
      'The filter returns `true` when `balance.amount <= 0`, meaning it keeps wallets with no funds and hides wallets that have funds. This is the opposite of what a wallet page should do.',
    badCode: `if (balance.amount <= 0) {
  return true;   // ← keeps zero & negative balances
}`,
    goodCode: `if (balance.amount > 0) {
  return true;   // ← keeps positive balances only
}`,
    explanation:
      'Change `<= 0` to `> 0` so only balances with actual funds are displayed.',
    prevention: {
      tool: 'Unit Test',
      tip: 'A unit test that asserts "wallets with amount > 0 are included and amount ≤ 0 are excluded" would have caught this immediately. Logic inversions like this are invisible to linters but trivial to catch with a well-named test case.',
    },
  },
  {
    id: 4,
    severity: 'warning',
    title: '`prices` in `useMemo` deps but never used inside the memo',
    description:
      '`sortedBalances` memoization lists `prices` as a dependency, but the computation inside never reads `prices`. This means the expensive sort/filter reruns every time prices update — for no reason.',
    badCode: `const sortedBalances = useMemo(() => {
  return balances.filter(...).sort(...);
  // prices is never read here ↑
}, [balances, prices]);   // ← prices is a phantom dependency`,
    goodCode: `const sortedBalances = useMemo(() => {
  return balances.filter(...).sort(...);
}, [balances]);   // ← prices removed`,
    explanation:
      'Remove `prices` from the dependency array. Only include values that are actually read inside the callback.',
    prevention: {
      tool: 'ESLint',
      rule: 'react-hooks/exhaustive-deps',
      tip: 'The `react-hooks/exhaustive-deps` rule (from `eslint-plugin-react-hooks`) warns about both missing and unnecessary dependencies. It detects that `prices` is listed but never read inside the `useMemo` callback, prompting the developer to remove it.',
    },
  },
  {
    id: 5,
    severity: 'error',
    title: '`formattedBalances` computed but never used — `balance.formatted` is always `undefined`',
    description:
      'The component computes `formattedBalances` (which adds the `formatted` field), but then maps `rows` over `sortedBalances` instead. So `balance.formatted` passed to `<WalletRow>` is always `undefined`.',
    badCode: `const formattedBalances = sortedBalances.map((balance) => ({
  ...balance,
  formatted: balance.amount.toFixed(),
}));

// formattedBalances is never used below ↓
const rows = sortedBalances.map((balance: FormattedWalletBalance) => {
  return <WalletRow formattedAmount={balance.formatted} />;  // ← undefined!
});`,
    goodCode: `// Merge into one pipeline inside useMemo
const sortedBalances = useMemo(() =>
  balances
    .filter(...)
    .sort(...)
    .map((balance) => ({
      ...balance,
      formatted: balance.amount.toFixed(2),
    })),
[balances]);

const rows = sortedBalances.map((balance) => (
  <WalletRow formattedAmount={balance.formatted} />  // ← correct
));`,
    explanation:
      'Either map `rows` over `formattedBalances`, or (better) merge the `.map()` into the `useMemo` pipeline so the data is always in sync.',
    prevention: {
      tool: 'TypeScript',
      rule: 'noUnusedLocals',
      tip: 'Enabling `noUnusedLocals: true` in `tsconfig.json` causes TypeScript to emit an error for `formattedBalances` because it is assigned but never read. This would force the developer to either use it or delete it, preventing the silent `undefined` bug.',
    },
  },
  {
    id: 6,
    severity: 'warning',
    title: '`getPriority` accepts `any` — loses type safety',
    description:
      'Using `any` for the `blockchain` parameter disables TypeScript\'s ability to catch typos or wrong argument types at compile time.',
    badCode: `const getPriority = (blockchain: any): number => {
  switch (blockchain) { ... }
};`,
    goodCode: `function getPriority(blockchain: string): number {
  const priorities: Record<string, number> = {
    Osmosis: 100, Ethereum: 50, Arbitrum: 30, Zilliqa: 20, Neo: 20,
  };
  return priorities[blockchain] ?? -99;
}`,
    explanation:
      'Type the parameter as `string` (or a specific union). The lookup table form also eliminates repetitive `case` branches.',
    prevention: {
      tool: 'ESLint',
      rule: '@typescript-eslint/no-explicit-any',
      tip: 'The `@typescript-eslint/no-explicit-any` rule flags every use of the `any` type, encouraging developers to replace it with a specific type. Combined with `strict: true` in `tsconfig.json`, TypeScript itself will also warn when `any` propagates through the call site.',
    },
  },
  {
    id: 7,
    severity: 'warning',
    title: 'Array index used as React `key` — breaks reconciliation',
    description:
      'Using the array `index` as `key` causes React to incorrectly reuse DOM nodes when items are added, removed, or reordered, leading to visual bugs and lost state.',
    badCode: `const rows = sortedBalances.map((balance, index) => (
  <WalletRow key={index} ... />   // ← unstable key
));`,
    goodCode: `const rows = sortedBalances.map((balance) => (
  <WalletRow key={balance.currency} ... />   // ← stable, unique key
));`,
    explanation:
      'Use `balance.currency` (or any stable unique identifier) as the key instead of the loop index.',
    prevention: {
      tool: 'ESLint',
      rule: 'react/no-array-index-key',
      tip: 'The `react/no-array-index-key` rule (from `eslint-plugin-react`) disallows the use of an array index as the `key` prop. It forces the developer to choose a stable, meaningful identifier from the data instead.',
    },
  },
  {
    id: 8,
    severity: 'info',
    title: '`getPriority` re-created on every render',
    description:
      'Defining `getPriority` inside the component body means a brand-new function object is allocated on every render. The function has no dependency on any state or props, so it gains nothing from being inside the component.',
    badCode: `const WalletPage = (props) => {
  // new function reference every render ↓
  const getPriority = (blockchain: any): number => {
    switch (blockchain) { ... }
  };
  ...
};`,
    goodCode: `// Defined once at module scope
function getPriority(blockchain: string): number { ... }

const WalletPage = (props) => {
  // getPriority is stable — no re-creation
};`,
    explanation:
      'Move `getPriority` outside the component to module scope. It will be created once and reused across all renders.',
    prevention: {
      tool: 'Code Review',
      tip: 'No linter rule catches this directly, but a good code review checklist asks: "Does this function close over any state or props?" If not, it belongs at module scope. Alternatively, wrapping it in `useCallback([])` is a weaker fix — moving it out entirely is cleaner and more efficient.',
    },
  },
  {
    id: 9,
    severity: 'info',
    title: '`children` destructured from props but never rendered',
    description:
      '`children` is pulled out of `props` but is never placed in the JSX. If it is intentionally ignored, the destructuring is dead code. If it should be rendered, it is a bug.',
    badCode: `const { children, ...rest } = props;
// ...
return <div {...rest}>{rows}</div>;  // ← children never used`,
    goodCode: `const { ...rest } = props;  // remove unused children
return <div {...rest}>{rows}</div>;`,
    explanation:
      'Remove the `children` destructuring. If children should be supported, add `{children}` to the JSX.',
    prevention: {
      tool: 'TypeScript',
      rule: 'noUnusedLocals',
      tip: 'Enabling `noUnusedLocals: true` in `tsconfig.json` makes TypeScript flag the `children` variable as declared but never read, surfacing the dead code at compile time before it ships.',
    },
  },
  {
    id: 10,
    severity: 'warning',
    title: 'Sort comparator returns `undefined` for equal-priority items',
    description:
      'When `leftPriority === rightPriority` neither branch runs, so the comparator returns `undefined` (implicitly). The spec for `Array.prototype.sort` requires returning a number; `undefined` coerces to `NaN` and produces unpredictable ordering.',
    badCode: `if (leftPriority > rightPriority) {
  return -1;
} else if (rightPriority > leftPriority) {
  return 1;
}
// ← implicit return undefined when equal`,
    goodCode: `// Simplified to a single arithmetic expression
return rightPriority - leftPriority;  // returns 0 when equal`,
    explanation:
      'Replace the if/else with a simple subtraction. It handles all three cases (greater, less, equal) correctly in one line.',
    prevention: {
      tool: 'TypeScript',
      rule: 'noImplicitReturns',
      tip: 'Enabling `noImplicitReturns: true` in `tsconfig.json` causes TypeScript to error on functions that do not return a value on every code path. This would flag the comparator\'s missing `return` for the equal-priority case, forcing the developer to handle it explicitly.',
    },
  },
];
