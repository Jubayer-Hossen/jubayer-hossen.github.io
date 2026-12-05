// Drawing the room: floor, walls, border and furniture.

import { ATLAS } from "../assets/atlas.js";
import { TILE, COLS, ROWS, WALL_ROWS, OBJECTS } from "./map.js";

function drawTile(ctx, tiles, name, col, row) {
  const [sx, sy, w, h] = ATLAS.tiles[name];
  ctx.drawImage(tiles, sx, sy, w, h, col * TILE, row * TILE, w, h);
}

// Top-left pixel where an object's sprite is drawn.
// (col, row) is the tile under its bottom-left corner, so we go up by its height.
export function objectPosition(obj) {
  const [, , w, h] = ATLAS.objects[obj.sprite];
  return { x: obj.col * TILE, y: (obj.row + 1) * TILE - h, w, h };
}

export function drawObject(ctx, objects, obj) {
  const [sx, sy, w, h] = ATLAS.objects[obj.sprite];
  const p = objectPosition(obj);
  ctx.drawImage(objects, sx, sy, w, h, p.x, p.y, w, h);
}

// Everything that never moves gets drawn once into an offscreen canvas.
// Each frame we copy that one image instead of redrawing ~200 tiles.
export function bakeBackground(tiles, objects) {
  const bg = document.createElement("canvas");
  bg.width = COLS * TILE;
  bg.height = ROWS * TILE;
  const ctx = bg.getContext("2d");

  for (let row = 1; row < ROWS - 1; row++) {
    for (let col = 1; col < COLS - 1; col++) {
      if (row === WALL_ROWS[0]) drawTile(ctx, tiles, "wall_top", col, row);
      else if (row === WALL_ROWS[1]) drawTile(ctx, tiles, "wall_bottom", col, row);
      else drawTile(ctx, tiles, `floor${col % 3}${row % 2}`, col, row); // vary the planks
    }
  }

  // border frame around the whole room
  const last = { c: COLS - 1, r: ROWS - 1 };
  for (let col = 1; col < last.c; col++) {
    drawTile(ctx, tiles, "wall_cap", col, 0); // top of the wall, under the border line
    drawTile(ctx, tiles, "border_t", col, 0);
    drawTile(ctx, tiles, "border_b", col, last.r);
  }
  for (let row = 1; row < last.r; row++) {
    drawTile(ctx, tiles, "border_l", 0, row);
    drawTile(ctx, tiles, "border_r", last.c, row);
  }
  drawTile(ctx, tiles, "border_tl", 0, 0);
  drawTile(ctx, tiles, "border_tr", last.c, 0);
  drawTile(ctx, tiles, "border_bl", 0, last.r);
  drawTile(ctx, tiles, "border_br", last.c, last.r);

  // things on the wall and on the floor sit under everything else
  for (const obj of OBJECTS) {
    if (obj.layer === "wall" || obj.layer === "rug") drawObject(ctx, objects, obj);
  }
  return bg;
}
