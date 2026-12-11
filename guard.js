// No-spoiler guard: catches hints where the AI slipped in code.
// shortcut: regex check only, can miss unusual code styles; upgrade to a second
// AI "judge" call if users report leaks.
const CODE_PATTERNS = [
  /```/,                     // markdown code block
  /class\s+Solution/,        // LeetCode starter class
  /\bdef\s+\w+\s*\(/,        // Python function
  /\bfunction\s*\w*\s*\(/,   // JS function
  /=>/,                      // JS arrow function
  /\b(for|while|if)\s*\(/,   // C/C++/Java/JS control flow
  /\w+\[[^\]]+\]\s*[+\-*]?=[^=]/, // assignment like dp[i] = ...
  /;\s*$/m,                  // line ending in a semicolon
];

function looksLikeCode(text) {
  return CODE_PATTERNS.some((re) => re.test(text));
}

// The panel shows plain text, so strip Markdown/LaTeX the AI adds anyway:
// "$O(n^2)$" -> "O(n^2)", "**two pointers**" -> "two pointers".
function toPlainText(text) {
  return text
    .replace(/\$\$?([^$]+?)\$\$?/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\\(times|cdot)/g, "×")
    .trim();
}

globalThis.looksLikeCode = looksLikeCode;
globalThis.toPlainText = toPlainText;
