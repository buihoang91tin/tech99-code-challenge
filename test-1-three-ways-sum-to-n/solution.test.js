const { sum_to_n_a, sum_to_n_b, sum_to_n_c } = require('./solution');

// ── Shared correctness tests (run for all 3 implementations) ────────────────
const impls = [
  ['sum_to_n_a (Gauss formula)',  sum_to_n_a],
  ['sum_to_n_b (iterative loop)', sum_to_n_b],
  ['sum_to_n_c (recursion)',      sum_to_n_c],
];

describe.each(impls)('%s', (_name, fn) => {
  test('sum to 5 = 15',  () => expect(fn(5)).toBe(15));
  test('sum to 10 = 55', () => expect(fn(10)).toBe(55));
  test('sum to 1 = 1',   () => expect(fn(1)).toBe(1));
  test('sum to 0 = 0',   () => expect(fn(0)).toBe(0));
  test('negative n = 0', () => expect(fn(-5)).toBe(0));

  test('all three agree on n = 42', () => {
    expect(fn(42)).toBe(sum_to_n_a(42)); // Gauss is the reference
  });
});

// ── Large-n test: only O(1)/O(n)-iterative can handle 100 000 ───────────────
// sum_to_n_c is recursive — JS call stack overflows for large n (expected).
describe.each([
  ['sum_to_n_a (Gauss formula)',  sum_to_n_a],
  ['sum_to_n_b (iterative loop)', sum_to_n_b],
])('%s — large input', (_name, fn) => {
  test('n = 100 000 → 5 000 050 000, within MAX_SAFE_INTEGER', () => {
    const result = fn(100_000);
    expect(result).toBe(5_000_050_000);
    expect(result).toBeLessThan(Number.MAX_SAFE_INTEGER);
  });
});

describe('sum_to_n_c (recursion) — known limitation', () => {
  test('throws RangeError (stack overflow) for very large n', () => {
    expect(() => sum_to_n_c(100_000)).toThrow(RangeError);
  });
});
