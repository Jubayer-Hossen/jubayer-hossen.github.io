// The info panel and the prompt line under the game.

import { setInputEnabled } from "./input.js";

const dialog = document.getElementById("panel");
const titleEl = document.getElementById("panel-title");
const bodyEl = document.getElementById("panel-body");
const promptEl = document.getElementById("prompt");

// Phones and tablets get tap instructions instead of keyboard ones.
const touch = window.matchMedia("(pointer: coarse)").matches;
const DEFAULT_PROMPT = touch
  ? "Tap the floor to walk. Tap things to find out about me."
  : "Walk up to things to find out about me, or click them.";
if (touch) document.getElementById("hint").textContent = "Tap to walk, tap things to look at them.";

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
  let text = DEFAULT_PROMPT;
  if (zone) {
    const action = zone.prompt.toLowerCase();
    text = touch ? `Tap it to ${action}` : `Press E to ${action}`;
  }
  if (text !== lastPrompt) {
    // only touch the page when the text changes, not 60 times a second
    promptEl.textContent = text;
    lastPrompt = text;
  }
}
