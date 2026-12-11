# HintLadder Privacy Policy

_Last updated: 12 December 2026_

HintLadder is a Chrome extension that gives step-by-step hints for LeetCode problems. This page explains what data it uses.

## What is stored, and where

HintLadder stores two things, **only in your own browser** (`chrome.storage.local`):

- **Your Gemini API key**, which you enter on the Options page.
- **Hint counts per topic** (for example "Array: 5"), shown in the popup.

This data never leaves your browser except as described below. You can delete the hint counts with the **Reset** button in the popup, and everything is removed when you uninstall the extension.

## What is sent, and to whom

When you click **Hint**, HintLadder sends this to **Google's Gemini API** (`generativelanguage.googleapis.com`) to generate the hint:

- the text and name of the LeetCode problem you have open,
- the hints you already received for that problem,
- your Gemini API key, to authenticate the request.

Google handles this data under its own terms: [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms) and [Google Privacy Policy](https://policies.google.com/privacy). On the free tier, Google may use prompts to improve its products.

Nothing is sent to the developer of HintLadder. There is no HintLadder server, no analytics, no tracking, and no ads.

## What is not collected

HintLadder does not read or send your LeetCode account details, your code, your browsing history, or any page other than LeetCode problem pages.

## Contact

Questions: open an issue at [github.com/Chandan-yad/hintladder/issues](https://github.com/Chandan-yad/hintladder/issues).
