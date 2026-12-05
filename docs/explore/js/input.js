// Keyboard input: tracks which direction keys are held down right now.

const KEYS = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
};

const held = new Set();

window.addEventListener("keydown", (e) => {
  const dir = KEYS[e.code];
  if (!dir) return;
  held.add(dir);
  e.preventDefault(); // stop arrow keys from scrolling the page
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
