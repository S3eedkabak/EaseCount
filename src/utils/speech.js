/**
 * Optional speech for totals / change — helps users who process numbers better by hearing them.
 */

export function canSpeak() {
  return typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined";
}

export function speak(text, opts = {}) {
  if (!canSpeak() || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = opts.rate ?? 0.92;
    u.pitch = opts.pitch ?? 1;
    u.lang = opts.lang ?? "en-US";
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
