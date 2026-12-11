// Background service worker: the only part that talks to Gemini.
// Content scripts can't freely call other websites (CORS), but the background
// worker can, for hosts listed in manifest "host_permissions".
importScripts("guard.js"); // gives us looksLikeCode()

const MODEL = "gemini-4-hydrogen"; // has a free tier in Google AI Studio
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Each level helps a little more than the one before. None ever gives code.
const LEVELS = {
  1: "Name only the general pattern or technique to try (for example 'two pointers'). One sentence.",
  2: "Give the key observation that makes this pattern work for this problem. One or two sentences.",
  3: "Say which data structure to use and the main steps, in plain words. Two or three sentences.",
  4: "Explain the full approach in plain words, plus its time and space complexity. At most four sentences.",
};

async function askGemini(apiKey, prompt) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Gemini error ${res.status}`);
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned no hint. Try again.");
  return text.trim();
}

async function getHint({ slug, description, level, previous }) {
  const { apiKey } = await chrome.storage.local.get("apiKey");
  if (!apiKey) throw new Error("No API key. Open HintLadder options and save your Gemini key.");
  if (!LEVELS[level]) throw new Error("No more hints for this problem.");

  const prompt =
    "You are a coding tutor. A student is stuck on this LeetCode problem.\n" +
    `This is hint level ${level} of 4. ${LEVELS[level]}\n` +
    "Rules: never write code or pseudocode, and never repeat an earlier hint.\n" +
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
