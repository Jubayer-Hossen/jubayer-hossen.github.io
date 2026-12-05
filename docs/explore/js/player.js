// The character: position, movement, collision and animation.

import { TILE, COLS, ROWS, FLOOR_TOP } from "./map.js";

export const SPEED = 64; // pixels per second
const FRAMES = 6; // frames per animation in player.png
// Order of directions in player.png: right, up, left, down
const DIR_INDEX = { right: 0, up: 1, left: 2, down: 3 };

// The collision box sits around the feet, not the whole body,
// so the head can overlap things "behind" the character.
const FEET_W = 10;
const FEET_H = 6;

export function createPlayer(col, row) {
  return {
    x: col * TILE + TILE / 2, // x,y = point between the feet
    y: row * TILE + TILE - 2,
    facing: "down",
    moving: false,
    animTime: 0,
  };
}

function feetBox(x, y) {
  return { x: x - FEET_W / 2, y: y - FEET_H, w: FEET_W, h: FEET_H };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function blocked(x, y, solids) {
  const box = feetBox(x, y);
  // stay inside the floor area: walls above, borders on the sides and bottom
  if (box.x < TILE || box.x + box.w > (COLS - 1) * TILE) return true;
  if (box.y < FLOOR_TOP * TILE || box.y + box.h > (ROWS - 1) * TILE) return true;
  return solids.some((s) => overlaps(box, s));
}

export function updatePlayer(p, dir, dt, solids) {
  p.moving = dir.x !== 0 || dir.y !== 0;

  if (p.moving) {
    // diagonal movement shouldn't be faster than straight movement
    const len = Math.hypot(dir.x, dir.y);
    const dx = (dir.x / len) * SPEED * dt;
    const dy = (dir.y / len) * SPEED * dt;

    // Move one axis at a time. If x is blocked you can still slide along y,
    // which feels much better than stopping dead against a wall.
    if (!blocked(p.x + dx, p.y, solids)) p.x += dx;
    if (!blocked(p.x, p.y + dy, solids)) p.y += dy;

    // face the way you're mostly going; horizontal wins on exact diagonals
    if (Math.abs(dir.x) >= Math.abs(dir.y)) p.facing = dir.x > 0 ? "right" : "left";
    else p.facing = dir.y > 0 ? "down" : "up";
  }

  p.animTime += dt;
}

export function drawPlayer(ctx, p, sheet) {
  const fps = p.moving ? 10 : 5;
  const frame = Math.floor(p.animTime * fps) % FRAMES;
  const sx = (DIR_INDEX[p.facing] * FRAMES + frame) * 16;
  const sy = p.moving ? 32 : 0; // row 0 = idle, row 1 = walk
  // the sprite is 16x32 with the feet near the bottom
  ctx.drawImage(sheet, sx, sy, 16, 32, Math.round(p.x - 8), Math.round(p.y - 30), 16, 32);
}
