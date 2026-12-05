// Keyboard input: tracks which direction keys are held, and reports the action key.

const KEYS = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
};
const ACTION_KEYS = new Set(["KeyE", "Enter", "Space"]);

const held = new Set();
let actionHandler = () => {};
let enabled = true;

window.addEventListener("keydown", (e) => {
  if (!enabled) return; // e.g. while a panel is open, let the panel have the keys
  const dir = KEYS[e.code];
  if (dir) {
    held.add(dir);
    e.preventDefault(); // stop arrow keys from scrolling the page
  } else if (ACTION_KEYS.has(e.code) && !e.repeat) {
    // don't hijack Enter/Space when a link or button has focus
    if (e.target.closest && e.target.closest("a, button")) return;
    e.preventDefault();
    actionHandler();
  }
});

window.addEventListener("keyup", (e) => {
  const dir = KEYS[e.code];
  if (dir) held.delete(dir);
});

// If the window loses focus, forget held keys so the character doesn't keep walking.
window.addEventListener("blur", () => held.clear());

// Returns the movement direction as {x, y}, each -1, 0 or 1.
export function getDirection() {
  return {
    x: (held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0),
    y: (held.has("down") ? 1 : 0) - (held.has("up") ? 1 : 0),
  };
}

export function onAction(handler) {
  actionHandler = handler;
}

export function setInputEnabled(on) {
  enabled = on;
  held.clear();
}
