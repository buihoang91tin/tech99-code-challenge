/**
 * Problem 1: Three Ways to Sum to N
 *
 * Input:  n — any integer
 * Output: summation 1 + 2 + ... + n
 *
 * Assumption: n can be negative. For n <= 0 the sum is 0.
 * (The problem states the result will always be < Number.MAX_SAFE_INTEGER,
 *  so we only need to handle the positive-integer range in practice.)
 */

// ─── Implementation A: Gauss closed-form formula ────────────────────────────
// O(1) time, O(1) space.
// Uses the well-known arithmetic-series identity: sum = n*(n+1)/2
var sum_to_n_a = function (n) {
  if (n <= 0) return 0;
  return (n * (n + 1)) / 2;
};

// ─── Implementation B: Iterative accumulation ───────────────────────────────
// O(n) time, O(1) space.
// Plain for-loop; easy to reason about and debug.
var sum_to_n_b = function (n) {
  if (n <= 0) return 0;
  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i;
  }
  return sum;
};

// ─── Implementation C: Recursive reduction ──────────────────────────────────
// O(n) time, O(n) space (call stack).
// Demonstrates the recursive decomposition: sum(n) = n + sum(n-1)
var sum_to_n_c = function (n) {
  if (n <= 0) return 0;
  return n + sum_to_n_c(n - 1);
};

module.exports = { sum_to_n_a, sum_to_n_b, sum_to_n_c };
