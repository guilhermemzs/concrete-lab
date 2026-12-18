import assert from "node:assert/strict";
import { stats, ranks, corr, ratio, csv, bins } from "./src/math.ts";
assert.deepEqual(stats([1, 2, 3, 4]).slice(0, 9), [
  4,
  2.5,
  2.5,
  Math.sqrt(5 / 3),
  5 / 3,
  1,
  1.75,
  3.25,
  4,
]);
assert.ok(Number.isNaN(stats([2])[3]));
assert.deepEqual(ranks([4, 2, 2, 1]), [4, 2.5, 2.5, 1]);
assert.equal(corr([1, 2, 3], [5, 4, 3]), -1);
assert.ok(Number.isNaN(corr([2, 2], [1, 2])));
assert.equal(ratio(180, 300), 0.6);
assert.equal(ratio(180, 300 + 100 + 50), 0.4);
assert.ok(Number.isNaN(ratio(1, 0)));
assert.deepEqual(bins([0, 1, 2, 3, 4], 2).counts, [2, 3]);
assert.equal(
  csv([
    ["A", "B"],
    [1, null],
    ['a"b', 2],
  ]),
  '\ufeff"A","B"\r\n"1",""\r\n"a""b","2"',
);
