// Saves and loads the Gemini API key using chrome.storage.local.
const input = document.getElementById("apiKey");
const status = document.getElementById("status");

// Show the saved key (masked) when the page opens.
chrome.storage.local.get("apiKey").then(({ apiKey }) => {
  if (apiKey) input.value = apiKey;
});

document.getElementById("save").addEventListener("click", async () => {
  const apiKey = input.value.trim();
  if (!apiKey) {
    status.style.color = "red";
    status.textContent = "Key is empty.";
    return;
  }
  await chrome.storage.local.set({ apiKey });
  status.style.color = "green";
  status.textContent = "Saved ✓";
});
