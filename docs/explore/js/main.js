// Entry point: load images, then run the game loop.

import { TILE, COLS, ROWS, OBJECTS, BASE_HEIGHT } from "./map.js";
import { ZONES } from "./zones.js";
import { bakeBackground, drawObject, objectPosition } from "./render.js";
import { createPlayer, updatePlayer, drawPlayer } from "./player.js";
import { getDirection, onAction } from "./input.js";
import { openPanel, isPanelOpen, setPrompt } from "./ui.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = COLS * TILE; // the game is drawn at the pack's real pixel size...
canvas.height = ROWS * TILE;

// ...and scaled up so it fills the screen.
function fitToScreen() {
  const maxW = window.innerWidth - 16;
  const maxH = window.innerHeight - 140;
  const fit = Math.min(maxW / canvas.width, maxH / canvas.height);
  // Whole numbers keep pixels perfectly even. On small screens that would mean
  // a tiny 1x room, so there we use the exact fit instead.
  const scale = fit >= 2 ? Math.floor(fit) : Math.max(fit, 1);
  canvas.style.width = `${canvas.width * scale}px`;
  canvas.style.height = `${canvas.height * scale}px`;
}
window.addEventListener("resize", fitToScreen);
fitToScreen();

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

const [tiles, objects, playerSheet] = await Promise.all([
  loadImage("assets/tiles.png"),
  loadImage("assets/objects.png"),
  loadImage("assets/player.png"),
]);

const background = bakeBackground(tiles, objects);
const solidObjects = OBJECTS.filter((o) => !o.layer || o.layer === "solid");

// collision boxes: the bottom strip of each solid object
const solids = solidObjects.map((o) => {
  const p = objectPosition(o);
  return { x: p.x + 1, y: p.y + p.h - BASE_HEIGHT, w: p.w - 2, h: BASE_HEIGHT };
});

// ---- zones ----
const bySprite = Object.fromEntries(OBJECTS.map((o) => [o.sprite, o]));

function zoneAt(x, y) {
  // which zone's floor area are the feet standing in?
  const col = x / TILE;
  const row = y / TILE;
  return ZONES.find((z) =>
    z.areas.some((a) => col >= a.col && col < a.col + a.w && row >= a.row && row < a.row + a.h)
  );
}

function zoneUnderPointer(x, y) {
  // which object (with a zone) is drawn at this point on the canvas?
  return ZONES.find((z) =>
    [z.sprite, ...(z.also || [])].some((name) => {
      const p = objectPosition(bySprite[name]);
      return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
    })
  );
}

// A small "!" bubble above the active object, drawn in the same pixel style.
function drawBubble(zone, time) {
  const p = objectPosition(bySprite[zone.sprite]);
  const bob = Math.round(Math.sin(time * 5)); // gentle 1px up-and-down
  const x = Math.round(p.x + p.w / 2 - 5);
  const y = Math.max(1, p.y - 12 + bob);
  ctx.fillStyle = "#2b2a33";
  ctx.fillRect(x, y, 11, 10); // outline
  ctx.fillRect(x + 4, y + 10, 3, 2); // little tail
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(x + 1, y + 1, 9, 8);
  ctx.fillStyle = "#d9534f";
  ctx.fillRect(x + 5, y + 2, 1, 4); // "!"
  ctx.fillRect(x + 5, y + 7, 1, 1);
}

const player = createPlayer(7, 9);
let activeZone = null;

onAction(() => {
  if (activeZone && !isPanelOpen()) openPanel(activeZone);
});

// mouse and touch: click an object to open its panel directly
function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * canvas.width,
    y: ((e.clientY - r.top) / r.height) * canvas.height,
  };
}
canvas.addEventListener("click", (e) => {
  const { x, y } = toGameCoords(e);
  const zone = zoneUnderPointer(x, y);
  if (zone) openPanel(zone);
});
canvas.addEventListener("mousemove", (e) => {
  const { x, y } = toGameCoords(e);
  canvas.style.cursor = zoneUnderPointer(x, y) ? "pointer" : "default";
});

// ---- game loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05); // seconds; capped so a lag spike can't teleport you
  last = now;

  updatePlayer(player, getDirection(), dt, solids);
  activeZone = zoneAt(player.x, player.y);
  setPrompt(activeZone);

  ctx.drawImage(background, 0, 0);

  // Depth sorting: draw whatever is higher up on screen first.
  // An object's "depth" is its bottom edge; the player's is their feet.
  const drawables = solidObjects.map((o) => {
    const p = objectPosition(o);
    return { depth: p.y + p.h, draw: () => drawObject(ctx, objects, o) };
  });
  drawables.push({ depth: player.y, draw: () => drawPlayer(ctx, player, playerSheet) });
  drawables.sort((a, b) => a.depth - b.depth);
  for (const d of drawables) d.draw();

  if (activeZone && !isPanelOpen()) drawBubble(activeZone, now / 1000);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for automated checks in the browser console
window.__game = { player, solids, get activeZone() { return activeZone; } };
