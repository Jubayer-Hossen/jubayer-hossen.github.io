// Tap-to-walk: find a route around the furniture and follow it.
//
// The room is treated as a grid of tiles. A tile is walkable if the character
// could stand in the middle of it without bumping into anything. Then a
// breadth-first search (BFS) spreads out from the character's tile, one ring of
// neighbours at a time, until it reaches the target. Because it searches in
// rings, the first route it finds is the shortest one.

import { TILE, COLS, ROWS } from "./map.js";
import { blocked, SPEED } from "./player.js";

// where the feet would stand inside a tile
const standX = (col) => col * TILE + TILE / 2;
const standY = (row) => row * TILE + TILE - 3;

export function buildWalkGrid(solids) {
  const grid = [];
  for (let row = 0; row < ROWS; row++) {
    grid.push([]);
    for (let col = 0; col < COLS; col++) {
      grid[row].push(!blocked(standX(col), standY(row), solids));
    }
  }
  return grid;
}

const STEPS = [
  [1, 0], [-1, 0], [0, 1], [0, -1], // straight
  [1, 1], [1, -1], [-1, 1], [-1, -1], // diagonal
];

// Shortest route from (fromCol, fromRow) to any tile for which isGoal() is true.
// Returns a list of points to walk through, or null if nothing is reachable.
export function findPath(grid, fromCol, fromRow, isGoal) {
  const key = (c, r) => r * COLS + c;
  const cameFrom = new Map([[key(fromCol, fromRow), null]]);
  const queue = [[fromCol, fromRow]];

  while (queue.length) {
    const [c, r] = queue.shift();
    if (isGoal(c, r)) {
      // walk back along cameFrom to rebuild the route, then flip it
      const path = [];
      for (let k = key(c, r); k !== null; k = cameFrom.get(k)) {
        path.push({ x: standX(k % COLS), y: standY(Math.floor(k / COLS)) });
      }
      path.reverse();
      path.shift(); // the first point is where we already are
      return path;
    }
    for (const [dc, dr] of STEPS) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
      if (!grid[nr][nc] || cameFrom.has(key(nc, nr))) continue;
      // no cutting corners: a diagonal step needs both straight neighbours free
      if (dc && dr && !(grid[r][nc] && grid[nr][c])) continue;
      cameFrom.set(key(nc, nr), key(c, r));
      queue.push([nc, nr]);
    }
  }
  return null;
}

// One frame of following the route. Returns the direction to walk in this frame
// ({x: 0, y: 0} once the last point is reached). Points are removed from the route as
// they're reached, so the route is finished when it's empty.
export function stepAlongPath(player, path, dt, solids) {
  const target = path[0];
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= SPEED * dt) {
    // close enough: land exactly on the point and aim for the next one next frame
    if (!blocked(target.x, target.y, solids)) {
      player.x = target.x;
      player.y = target.y;
    }
    path.shift();
    if (path.length === 0) return { x: 0, y: 0 };
    // keep the walk animation going instead of stopping for a frame at every tile
    const n = path[0];
    const nd = Math.hypot(n.x - player.x, n.y - player.y) || 1;
    return { x: (n.x - player.x) / nd, y: (n.y - player.y) / nd };
  }
  return { x: dx / dist, y: dy / dist };
}
