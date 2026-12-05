// Entry point: load images, then run the game loop.

import { TILE, COLS, ROWS, OBJECTS, BASE_HEIGHT } from "./map.js";
import { bakeBackground, drawObject, objectPosition } from "./render.js";
import { createPlayer, updatePlayer, drawPlayer } from "./player.js";
import { getDirection } from "./input.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = COLS * TILE; // the game is drawn at the pack's real pixel size...
canvas.height = ROWS * TILE;

// ...and scaled up by a whole number so every pixel stays crisp.
function fitToScreen() {
  const maxW = window.innerWidth - 16;
  const maxH = window.innerHeight - 120;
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

const player = createPlayer(7, 9);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05); // seconds; capped so a lag spike can't teleport you
  last = now;

  updatePlayer(player, getDirection(), dt, solids);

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

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for automated checks in the browser console
window.__game = { player, solids };
