// Weak-topic tracker: pure functions, no Chrome APIs, so they are easy to test.
// stats shape: { "hash-table": { name: "Hash Table", hints: 3 }, ... }

// topics: [{ slug: "hash-table", name: "Hash Table" }]
function addHint(stats, topics) {
  const next = { ...stats };
  for (const { slug, name } of topics) {
    const old = next[slug] || { name, hints: 0 };
    next[slug] = { name, hints: old.hints + 1 };
  }
  return next;
}

// Topics sorted by most hints taken first.
function weakest(stats, limit = 5) {
  return Object.values(stats)
    .sort((a, b) => b.hints - a.hints || a.name.localeCompare(b.name))
    .slice(0, limit);
}

globalThis.addHint = addHint;
globalThis.weakest = weakest;
