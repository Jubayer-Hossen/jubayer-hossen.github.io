// The info panel and the prompt line under the game.

import { setInputEnabled } from "./input.js";

const dialog = document.getElementById("panel");
const titleEl = document.getElementById("panel-title");
const bodyEl = document.getElementById("panel-body");
const promptEl = document.getElementById("prompt");

const DEFAULT_PROMPT = "Walk up to things to find out about me, or click them.";

export function openPanel(zone) {
  titleEl.textContent = zone.title;
  bodyEl.innerHTML = zone.body; // our own content from zones.js, not user input
  setInputEnabled(false);
  dialog.showModal(); // built-in modal: traps focus, Esc closes it
}

export function isPanelOpen() {
  return dialog.open;
}

// "close" fires however the dialog was closed: button, Esc key or backdrop click
dialog.addEventListener("close", () => setInputEnabled(true));

// clicking the dark backdrop outside the panel closes it
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});

let lastPrompt = null;
export function setPrompt(zone) {
  const text = zone ? `Press E to ${zone.prompt.toLowerCase()}` : DEFAULT_PROMPT;
  if (text !== lastPrompt) {
    // only touch the page when the text changes, not 60 times a second
    promptEl.textContent = text;
    lastPrompt = text;
  }
}
