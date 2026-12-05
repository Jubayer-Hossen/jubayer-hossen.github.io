// The room layout. Everything is measured in tiles (16x16 pixels).
//
//   col: 0 ............................ 15
//   row 0      border (top edge of the room)
//   rows 1-2   wall
//   rows 3-10  floor
//   row 11     border (bottom edge)

export const TILE = 16;
export const COLS = 16;
export const ROWS = 12;
export const WALL_ROWS = [1, 2];
export const FLOOR_TOP = 3; // first row you can walk on

// Furniture. (col, row) is the tile under the object's bottom-left corner,
// so a 48px-tall desk at row 3 sticks up over the wall behind it, like in real life.
//   layer "rug":  drawn on the floor, you walk over it
//   layer "wall": hangs on the wall, never blocks you
//   layer "solid" (default): blocks movement at its base, sorted by depth
export const OBJECTS = [
  { sprite: "blackboard", col: 8, row: 2, layer: "wall" },
  { sprite: "world_map", col: 10, row: 2, layer: "wall" },
  { sprite: "pinboard", col: 13, row: 1, layer: "wall" },

  { sprite: "rug", col: 7, row: 7, layer: "rug" },

  { sprite: "pc_setup", col: 1, row: 3 },
  { sprite: "bookshelf", col: 5, row: 3 },
  { sprite: "globe", col: 7, row: 3 },
  { sprite: "floor_lamp", col: 12, row: 3 },
  { sprite: "bed", col: 13, row: 4 },
  { sprite: "plant", col: 13, row: 10 },
  { sprite: "plant_big", col: 1, row: 10 },

  { sprite: "robot1", col: 10, row: 8 },
  { sprite: "robot2", col: 11, row: 8 },
  { sprite: "robot3", col: 12, row: 8 },
];

// How much of an object's base blocks you, in pixels from its bottom edge.
// Using only the bottom part means you can walk "behind" the top of a bookshelf.
export const BASE_HEIGHT = 10;
