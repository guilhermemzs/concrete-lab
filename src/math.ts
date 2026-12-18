export type Row = number[];
export const avg = (x: Row) => x.reduce((a, b) => a + b, 0) / x.length;
export const ratio = (a: number, b: number) => (b ? a / b : NaN);
export function stats(x: Row) {
  const s = x.slice().sort((a, b) => a - b),
    n = s.length,
    m = avg(s);
  function q(p: number) {
    let k = (n - 1) * p,
      i = Math.floor(k);
    return s[i] + (k - i) * (s[Math.ceil(k)] - s[i]);
  }
  const v = n > 1 ? s.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1) : NaN;
  return [
    n,
    m,
    q(0.5),
    Math.sqrt(v),
    v,
    s[0],
    q(0.25),
    q(0.75),
    s[n - 1],
    100 * ratio(Math.sqrt(v), Math.abs(m)),
  ];
}
export function ranks(x: Row) {
  let ids = x.map((_, i) => i).sort((a, b) => x[a] - x[b]),
    r = [];
  for (let i = 0, j; i < x.length; i = j) {
    j = i + 1;
    while (j < x.length && x[ids[j]] === x[ids[i]]) j++;
    for (let k = i; k < j; k++) r[ids[k]] = (i + j + 1) / 2;
  }
  return r;
}
export function corr(x: Row, y: Row) {
  let a = avg(x),
    b = avg(y),
    xy = 0,
    xx = 0,
    yy = 0;
  x.forEach((v, i) => {
    xy += (v - a) * (y[i] - b);
    xx += (v - a) ** 2;
    yy += (y[i] - b) ** 2;
  });
  return ratio(xy, Math.sqrt(xx * yy));
}
export function bins(x: Row, step?: number) {
  let lo = Math.min(...x),
    hi = Math.max(...x);
  step = step || (hi - lo) / 16 || 1;
  let start = Math.floor(lo / step) * step,
    n = Math.max(1, Math.ceil((hi - start) / step)),
    counts = Array(n).fill(0);
  for (let a of x) counts[Math.min(n - 1, Math.floor((a - start) / step))]++;
  return {
    counts,
    centers: counts.map((_, i) => start + (i + 0.5) * step),
    step,
  };
}
export function csv(rows: any[][]) {
  return (
    "\ufeff" +
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(
                typeof v === "number" && !isFinite(v) ? "" : (v ?? ""),
              ).replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
