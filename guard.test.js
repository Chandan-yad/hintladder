// Run with: node guard.test.js
require("./guard.js");
const assert = require("node:assert");

// Plain-English hints must pass.
const ok = [
  "Try the two pointers pattern.",
  "Use a hash map to remember each number you have seen; return the indices when the complement is found.",
  "Sort the array first, then think about what happens if the sum is too big.",
  "Time complexity is O(n) and space is O(n).",
];
for (const hint of ok) assert.strictEqual(looksLikeCode(hint), false, `false alarm: ${hint}`);

// Code must be caught.
const leaks = [
  "```python\nreturn [i, j]\n```",
  "class Solution { }",
  "def twoSum(nums, target):",
  "for (int i = 0; i < n; i++)",
  "dp[i] = dp[i-1] + dp[i-2]",
  "const seen = new Map();",
  "nums.map(x => x * 2)",
];
for (const hint of leaks) assert.strictEqual(looksLikeCode(hint), true, `missed: ${hint}`);

// LaTeX and Markdown are stripped for the plain-text panel.
assert.strictEqual(toPlainText("Runs in $O(n^2)$ time."), "Runs in O(n^2) time.");
assert.strictEqual(toPlainText("A string of length $n$ has $2n - 1$ centers."), "A string of length n has 2n - 1 centers.");
assert.strictEqual(toPlainText("Try **two pointers**."), "Try two pointers.");
assert.strictEqual(toPlainText("Costs $5 for 2 tries"), "Costs $5 for 2 tries"); // lone $ left alone
assert.strictEqual(toPlainText("  Plain hint.  "), "Plain hint.");

console.log("guard tests passed");
