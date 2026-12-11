// Run with: node retry.test.js
require("./retry.js");
const assert = require("node:assert");

const noWait = async () => {};
const fail = (status) => { const e = new Error(`HTTP ${status}`); e.status = status; throw e; };

(async () => {
  // First model works: no fallback used.
  let tried = [];
  let out = await tryModels(["a", "b"], async (m) => { tried.push(m); return `hint from ${m}`; }, noWait);
  assert.strictEqual(out, "hint from a");
  assert.deepStrictEqual(tried, ["a"]);

  // First model busy (503), second works.
  tried = [];
  out = await tryModels(["a", "b"], async (m) => { tried.push(m); return m === "a" ? fail(503) : "ok"; }, noWait);
  assert.strictEqual(out, "ok");
  assert.deepStrictEqual(tried, ["a", "b"]);

  // Quota used up (429) also falls back.
  out = await tryModels(["a", "b"], async (m) => (m === "a" ? fail(429) : "ok"), noWait);
  assert.strictEqual(out, "ok");

  // Wrong key (400) stops at once, keeps the real message.
  tried = [];
  await assert.rejects(
    tryModels(["a", "b"], async (m) => { tried.push(m); fail(400); }, noWait),
    /HTTP 400/,
  );
  assert.deepStrictEqual(tried, ["a"]);

  // All busy: friendly message.
  await assert.rejects(tryModels(["a", "b"], async () => fail(503), noWait), /Gemini is busy/);

  console.log("retry tests passed");
})().catch((e) => { console.error(e); process.exit(1); });
