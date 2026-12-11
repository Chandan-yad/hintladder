// Popup shown when you click the extension icon: top weak topics as bars.
const list = document.getElementById("list");

async function render() {
  const { stats = {} } = await chrome.storage.local.get("stats");
  const top = weakest(stats, 5);
  list.replaceChildren(); // clear old rows

  if (!top.length) {
    list.textContent = "No hints taken yet. Open a LeetCode problem and click 💡 Hint.";
    return;
  }
  const max = top[0].hints;
  for (const t of top) {
    const row = document.createElement("div");
    row.className = "row";
    row.textContent = `${t.name}: ${t.hints} hint${t.hints === 1 ? "" : "s"}`; // textContent: topic names come from a web page
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.width = `${(t.hints / max) * 100}%`;
    row.append(bar);
    list.append(row);
  }
}

document.getElementById("reset").addEventListener("click", async () => {
  if (!confirm("Delete all your hint counts?")) return;
  await chrome.storage.local.remove("stats");
  render();
});

document.getElementById("settings").addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

render();
