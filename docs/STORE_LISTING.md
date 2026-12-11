# Chrome Web Store listing (copy-paste into the Developer Dashboard)

## Store listing tab

**Name:** HintLadder – Step-by-step hints for LeetCode

**Summary (max 132 characters):**
Stuck on a LeetCode problem? Get 4 levels of hints, from pattern to full approach, without ever seeing the code.

**Category:** Education

**Language:** English

**Description:**

Stuck on a LeetCode problem but don't want to look at the solution? HintLadder gives you just enough help to keep going.

Click the 💡 Hint button on any LeetCode problem. Each click goes one level deeper:

• Level 1 – the pattern to try (for example "two pointers")
• Level 2 – the key observation that makes it work
• Level 3 – the data structure and main steps, in plain words
• Level 4 – the full approach with time and space complexity

HintLadder never shows code. Every AI reply is checked, and hints containing code are retried or hidden, so you still write the solution yourself.

Click the HintLadder icon to see your weak topics: the LeetCode topics where you needed the most hints. Revise those first.

How to start:
1. Get a free Gemini API key at aistudio.google.com
2. Open HintLadder's Options page and save the key
3. Open any LeetCode problem and click 💡 Hint

Privacy: your key and hint counts stay in your browser. Only the problem text and earlier hints are sent to Google's Gemini API to create the hint. No tracking, no ads, no developer server.

Open source: github.com/Chandan-yad/hintladder

HintLadder is an independent project and is not affiliated with LeetCode.

**Images needed:**
- Screenshot, 1280×800 (at least 1, up to 5): the hint panel with 2–3 levels showing; the weak-topics popup
- Small promo tile, 440×280

## Privacy practices tab

**Single purpose:**
Gives progressive, spoiler-free hints for the LeetCode problem the user has open, and tracks which topics needed the most hints.

**Permission justifications:**

- `storage`: Saves the user's own Gemini API key and their per-topic hint counts locally in the browser.
- Host permission `https://generativelanguage.googleapis.com/*`: Sends the open problem's text to Google's Gemini API to generate a hint. This is the only external service the extension contacts.
- Content script on `https://leetcode.com/*`: Adds the Hint button to LeetCode problem pages and reads the problem text and topic tags shown on the page.

**Remote code:** No, I am not using remote code. (All JavaScript is packaged in the extension.)

**Data usage – tick these:**
- Website content (the LeetCode problem text is sent to Gemini to create the hint)
- Authentication information (the user's own Gemini API key, stored locally and sent only to Google)

**Certify all three:**
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:**
https://github.com/Chandan-yad/hintladder/blob/main/PRIVACY.md
