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

// Panel above the button where the hint text appears.
const panel = document.createElement("div");
Object.assign(panel.style, {
  position: "fixed",
  bottom: "72px",
  right: "24px",
  zIndex: "99999",
  maxWidth: "340px",
  padding: "12px 14px",
  borderRadius: "10px",
  background: "#1e1e1e",
  color: "#fff",
  fontSize: "14px",
  lineHeight: "1.4",
  boxShadow: "0 4px 16px rgba(0,0,0,.4)",
  whiteSpace: "pre-wrap",
  display: "none",
});

function showPanel(text) {
  panel.textContent = text; // textContent, not innerHTML: never run AI output as HTML
  panel.style.display = "block";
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
let state = { slug: null, hints: [] };

function ladderText(extra = "") {
  const lines = state.hints.map((h, i) => `Level ${i + 1}/${MAX_LEVEL}: ${h}`);
  return [...lines, extra].filter(Boolean).join("\n\n");
}

button.addEventListener("click", async () => {
  const slug = currentProblemSlug();
  if (!slug) {
    showPanel("Open a problem first, then click Hint.");
    return;
  }
  if (state.slug !== slug) state = { slug, hints: [] };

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
    const res = await chrome.runtime.sendMessage({
      type: "getHint", slug, description, level, previous: state.hints,
    });
    if (res.error) {
      showPanel(ladderText(`⚠️ ${res.error}`));
    } else {
      asked.hints.push(res.hint);
      await recordHint();
      if (asked !== state) return; // user moved to another problem
      const next = level < MAX_LEVEL ? "Still stuck? Click Hint for the next level." : "";
      showPanel(ladderText(next));
    }
  } catch (err) {
    showPanel("⚠️ Extension was reloaded. Refresh this page and try again.");
  } finally {
    button.disabled = false;
  }
});

document.body.append(panel, button);
