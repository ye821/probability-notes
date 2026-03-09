/**
 * 允瑄備考 · 共用數學工具
 * fact, C, P（Ch.2 排列組合）、logFact, logC（Ch.3 大數運算）
 */

function fact(n) {
  if (n <= 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function C(n, r) {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  let result = 1;
  for (let i = 0; i < Math.min(r, n - r); i++) {
    result = result * (n - i) / (i + 1);
  }
  return Math.round(result);
}

function P(n, r) {
  if (r < 0 || r > n) return 0;
  return fact(n) / fact(n - r);
}

function logFact(n) {
  if (n <= 1) return 0;
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

function logC(n, r) {
  if (r < 0 || r > n) return -Infinity;
  return logFact(n) - logFact(r) - logFact(n - r);
}
