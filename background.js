// Background service worker: the only part that talks to Gemini.
// Content scripts can't freely call other websites (CORS), but the background
// worker can, for hosts listed in manifest "host_permissions".
importScripts("guard.js", "retry.js"); // gives us looksLikeCode() and tryModels()

// All have a free tier in Google AI Studio (checked Dec 2026). Fastest first; if one is busy,
// the next is tried. Short hints don't need deep reasoning, so each uses its lowest
// supported thinking level (Gemini 4 and 3.8 Flash don't support "minimal").
const MODELS = [
  { name: "gemini-3.5-flash-lite", thinking: "minimal" },
  { name: "gemini-3.8-flash", thinking: "low" },
  { name: "gemini-4-hydrogen", thinking: "low" },
];
const apiUrl = (model) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// Each level helps a little more than the one before. None ever gives code.
const LEVELS = {
  1: "Name only the general pattern or technique to try (for example 'two pointers'). One sentence.",
  2: "Give the key observation that makes this pattern work for this problem. One or two sentences.",
  3: "Say which data structure to use and the main steps, in plain words. Two or three sentences.",
  4: "Explain the full approach in plain words, plus its time and space complexity. At most four sentences.",
};

async function callModel(model, apiKey, prompt, useThinkingLevel = true) {
  const generationConfig = useThinkingLevel ? { thinkingConfig: { thinkingLevel: model.thinking } } : {};
  const res = await fetch(apiUrl(model.name), {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig }),
  });
  const data = await res.json().catch(() => ({})); // busy servers sometimes return non-JSON
  if (res.status === 400 && useThinkingLevel && /thinking/i.test(data.error?.message || "")) {
    // Model refused the thinking setting: ask again with Google's defaults instead of failing.
    return callModel(model, apiKey, prompt, false);
  }
  if (!res.ok) {
    const err = new Error(data.error?.message || `Gemini error ${res.status}`);
    err.status = res.status; // lets tryModels decide whether to fall back
    throw err;
  }
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned no hint. Try again.");
  return toPlainText(text);
}

function askGemini(apiKey, prompt) {
  return tryModels(MODELS, (model) => callModel(model, apiKey, prompt));
}

async function getHint({ slug, description, level, previous }) {
  const { apiKey } = await chrome.storage.local.get("apiKey");
  if (!apiKey) throw new Error("No API key. Open HintLadder options and save your Gemini key.");
  if (!LEVELS[level]) throw new Error("No more hints for this problem.");

  const prompt =
    "You are a coding tutor. A student is stuck on this LeetCode problem.\n" +
    `This is hint level ${level} of 4. ${LEVELS[level]}\n` +
    "Rules: never write code or pseudocode, and never repeat an earlier hint. " +
    "Write plain text only: no Markdown, no LaTeX, no $ signs (write O(n^2), not $O(n^2)$). " +
    "Keep it short and stick to the sentence limit.\n" +
    (previous.length ? `Earlier hints:\n- ${previous.join("\n- ")}\n` : "") +
    `\nProblem: ${slug}\n${description}`;

  let hint = await askGemini(apiKey, prompt);
  if (looksLikeCode(hint)) {
    // One retry with a firmer instruction before we give up.
    hint = await askGemini(apiKey, prompt + "\n\nYour last answer contained code. Answer in plain English sentences only.");
    if (looksLikeCode(hint)) throw new Error("Hint hidden: the AI tried to show code. Click Hint again.");
  }
  return hint;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type !== "getHint") return;
  getHint(msg)
    .then((hint) => sendResponse({ hint }))
    .catch((err) => sendResponse({ error: err.message }));
  return true; // keep the channel open: we answer asynchronously
});
