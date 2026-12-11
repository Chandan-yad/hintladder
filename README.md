# 💡 HintLadder

A Chrome extension that helps you get unstuck on LeetCode **without spoiling the solution**.

Instead of dumping the answer, it gives hints in 4 levels. Each click reveals a bit more, and the AI is never allowed to show code.

| Level | What you get |
|-------|--------------|
| 1 | Only the pattern name (e.g. "two pointers") |
| 2 | The key observation that makes it work |
| 3 | The data structure and main steps, in plain words |
| 4 | Full approach in words, with time and space complexity |

## Features

- **Hint ladder:** 4 progressive levels per problem; earlier hints are passed to the AI so it never repeats itself.
- **No-spoiler guard:** every AI reply is checked for code (code blocks, `def`, `for (`, `dp[i] =`, ...). If code slips in, it retries once, then hides the hint.
- **Instant next hint:** while you read one level, the next one is fetched in the background, so the next click shows it right away. If that early request fails, it simply asks again.
- **Weak topic tracker:** click the extension icon to see which topics (Array, DP, Graph, ...) needed the most hints, so you know what to revise.
- **Privacy:** your Gemini API key and hint counts are stored only in your browser (`chrome.storage.local`). Nothing goes to any server except Google's Gemini API. See the [privacy policy](PRIVACY.md).

## Install (developer mode)

1. Get a free Gemini API key at [aistudio.google.com](https://aistudio.google.com).
2. Download or clone this repo.
3. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select this folder.
4. Open the extension's **Options** page and save your API key.
5. Open any LeetCode problem and click **💡 Hint**.

## How it works

```
LeetCode page (content.js) --message--> background.js --fetch--> Gemini API
        ^                                    |
        +------------- hint ----------------+
```

- `content.js` runs inside the LeetCode page: adds the button, reads the problem text and topic tags, shows hints.
- `background.js` is the service worker that calls Gemini. Content scripts are limited by CORS; the background worker is not, for hosts listed in `host_permissions`.
- `guard.js` is the no-spoiler check; `tracker.js` holds the pure counting logic (kept free of Chrome APIs so it can be unit tested).
- `retry.js` falls back to the next free Gemini model when one is busy (HTTP 429/5xx); a wrong key stops at once.
- `popup.js` draws the weak-topic bars.

## Tests

```bash
node guard.test.js
node tracker.test.js
node retry.test.js
```

GitHub Actions runs these on every push and builds the extension zip.

## Known limits

- The guard is regex-based and can miss unusual code styles. A second AI "judge" call would be the next upgrade.
- LeetCode may change its page layout, which can break reading the problem text. The selectors are in `content.js` (`description_content` and `a[href^="/tag/"]`).
- Hint counts are per topic tag, so one problem with 4 hints adds 4 to each of its topics.

## License

MIT
