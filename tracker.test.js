// Run with: node tracker.test.js
require("./tracker.js");
const assert = require("node:assert");

const array = { slug: "array", name: "Array" };
const hash = { slug: "hash-table", name: "Hash Table" };
const dp = { slug: "dynamic-programming", name: "Dynamic Programming" };

// First hint creates entries.
let stats = addHint({}, [array, hash]);
assert.deepStrictEqual(stats, { array: { name: "Array", hints: 1 }, "hash-table": { name: "Hash Table", hints: 1 } });

// Repeat hints add up; the original object is not changed.
const before = JSON.stringify(stats);
const stats2 = addHint(stats, [array]);
assert.strictEqual(stats2.array.hints, 2);
assert.strictEqual(JSON.stringify(stats), before);

// No topics (page not loaded yet) changes nothing.
assert.deepStrictEqual(addHint(stats2, []), stats2);

// Weakest = most hints first; ties sorted by name; limit respected.
let all = addHint(addHint(addHint({}, [dp]), [dp]), [hash, array]);
assert.deepStrictEqual(weakest(all).map((t) => t.name), ["Dynamic Programming", "Array", "Hash Table"]);
assert.strictEqual(weakest(all, 1).length, 1);
assert.deepStrictEqual(weakest({}), []);

console.log("tracker tests passed");
