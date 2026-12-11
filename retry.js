// Try each model in order. If Google says "busy" or "quota used up" (retryable),
// wait a moment and move to the next model. Other errors (like a wrong key) stop at once.
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

async function tryModels(models, call, wait = (ms) => new Promise((r) => setTimeout(r, ms))) {
  for (const [i, model] of models.entries()) {
    try {
      return await call(model);
    } catch (err) {
      if (!RETRYABLE.has(err.status)) throw err;
      if (i < models.length - 1) await wait(1000);
    }
  }
  throw new Error("Gemini is busy right now. Wait a minute and click Hint again.");
}

globalThis.tryModels = tryModels;
