// Runs inside every leetcode.com page and adds a floating "Hint" button.

// LeetCode is a single-page app: the URL changes without a page reload,
// so we read the problem from the URL at click time, not once at load.
function currentProblemSlug() {
  const match = location.pathname.match(/^\/problems\/([^/]+)/);
  return match ? match[1] : null; // e.g. "two-sum"
}

const button = document.createElement("button");
button.textContent = "💡 Hint";
Object.assign(button.style, {
  position: "fixed",
  bottom: "24px",
  right: "24px",
  zIndex: "99999",
  padding: "10px 16px",
  border: "none",
  borderRadius: "20px",
  background: "#ffa116",
  color: "#000",
  fontWeight: "bold",
  cursor: "pointer",
});

// Panel above the button: a header (title, minimize, close) and a scrollable body.
const panel = document.createElement("div");
Object.assign(panel.style, {
  position: "fixed",
  bottom: "72px",
  right: "24px",
  zIndex: "99999",
  width: "340px",
  borderRadius: "10px",
  background: "#1e1e1e",
  color: "#fff",
  fontSize: "14px",
  lineHeight: "1.4",
  boxShadow: "0 4px 16px rgba(0,0,0,.4)",
  display: "none",
});

const header = document.createElement("div");
Object.assign(header.style, {
  display: "flex",
  alignItems: "center",
  padding: "8px 10px 8px 14px",
  borderBottom: "1px solid #333",
  fontWeight: "bold",
});
const title = document.createElement("span");
title.textContent = "💡 HintLadder";
title.style.flex = "1";

function headerButton(label, tip) {
  const b = document.createElement("button");
  b.textContent = label;
  b.title = tip;
  b.setAttribute("aria-label", tip);
  Object.assign(b.style, {
    background: "none",
    border: "none",
    color: "#aaa",
    fontSize: "18px",
    lineHeight: "1",
    padding: "2px 8px",
    cursor: "pointer",
  });
  return b;
}
const minimizeBtn = headerButton("–", "Minimize");
const closeBtn = headerButton("×", "Close");
header.append(title, minimizeBtn, closeBtn);

const body = document.createElement("div");
Object.assign(body.style, {
  padding: "12px 14px",
  maxHeight: "50vh", // long ladders scroll instead of covering the page
  overflowY: "auto",
  whiteSpace: "pre-wrap",
});
panel.append(header, body);

function setMinimized(min) {
  body.style.display = min ? "none" : "block";
  header.style.borderBottom = min ? "none" : "1px solid #333";
  minimizeBtn.textContent = min ? "+" : "–";
  minimizeBtn.title = min ? "Expand" : "Minimize";
  minimizeBtn.setAttribute("aria-label", minimizeBtn.title);
}
minimizeBtn.addEventListener("click", () => setMinimized(body.style.display !== "none"));
closeBtn.addEventListener("click", () => { panel.style.display = "none"; });

function showPanel(text) {
  body.textContent = text; // textContent, not innerHTML: never run AI output as HTML
  panel.style.display = "block";
  setMinimized(false);
  body.scrollTop = body.scrollHeight; // jump to the newest hint
}

// Topic tags (Array, Hash Table...) are links like /tag/hash-table/ on the problem page.
function problemTopics() {
  return [...document.querySelectorAll('a[href^="/tag/"]')].map((a) => ({
    slug: a.getAttribute("href").split("/")[2],
    name: a.textContent.trim(),
  }));
}

// Add one hint to the saved per-topic counts (shown in the popup).
async function recordHint() {
  const { stats = {} } = await chrome.storage.local.get("stats");
  await chrome.storage.local.set({ stats: addHint(stats, problemTopics()) });
}

const MAX_LEVEL = 4;
// Hints received so far for the problem that is open. Reset when the problem changes.
// "prefetch" holds the request for the next level, started early so the next click is instant.
let state = { slug: null, hints: [], prefetch: null };

function ladderText(extra = "") {
  const lines = state.hints.map((h, i) => `Level ${i + 1}/${MAX_LEVEL}: ${h}`);
  return [...lines, extra].filter(Boolean).join("\n\n");
}

// Ask the background worker for one hint. Never rejects: failures come back as { error }.
function requestHint(slug, description, level, previous) {
  return chrome.runtime
    .sendMessage({ type: "getHint", slug, description, level, previous: [...previous] })
    .catch(() => ({ error: "Extension was reloaded. Refresh this page and try again." }));
}

button.addEventListener("click", async () => {
  const slug = currentProblemSlug();
  if (!slug) {
    showPanel("Open a problem first, then click Hint.");
    return;
  }
  if (state.slug !== slug) state = { slug, hints: [], prefetch: null };

  const level = state.hints.length + 1;
  if (level > MAX_LEVEL) {
    showPanel(ladderText("That's all 4 hints. Now try writing the code yourself! 💪"));
    return;
  }

  // LeetCode's problem statement lives in this element (checked Dec 2026).
  const description =
    document.querySelector('[data-track-load="description_content"]')?.innerText || "";

  const asked = state; // if the user switches problem mid-request, keep the hint with the old one
  button.disabled = true;
  showPanel(ladderText(`Getting level ${level} hint…`));
  try {
    // Use the early request if it was for this level and didn't fail; otherwise ask now.
    let res = asked.prefetch?.level === level ? await asked.prefetch.promise : null;
    asked.prefetch = null;
    if (!res || res.error) res = await requestHint(slug, description, level, asked.hints);

    if (res.error) {
      if (asked === state) showPanel(ladderText(`⚠️ ${res.error}`));
      return;
    }
    asked.hints.push(res.hint);
    await recordHint(); // counted only when shown, not when prefetched
    if (level < MAX_LEVEL) {
      asked.prefetch = { level: level + 1, promise: requestHint(slug, description, level + 1, asked.hints) };
    }
    if (asked !== state) return; // user moved to another problem
    const next = level < MAX_LEVEL ? "Still stuck? Click Hint for the next level." : "";
    showPanel(ladderText(next));
  } finally {
    button.disabled = false;
  }
});

document.body.append(panel, button);
