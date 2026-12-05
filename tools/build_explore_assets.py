"""Cut the sprites used by the explore page out of LimeZu's Modern Interiors pack.

The pack's license allows using it in projects but not redistributing it, so the
repo only contains the few pieces the page actually draws, packed into three
small images in docs/explore/assets/.

Usage:
    python tools/build_explore_assets.py "/path/to/Assets/Modern Interiors"

To add a new object: add a line to OBJECTS below, rerun the script, then place
it in docs/explore/js/map.js using the same name.
"""
import json
import sys
from pathlib import Path

from PIL import Image

T = 16  # tile size in pixels (we use the 16x16 version of the pack)

if len(sys.argv) != 2:
    sys.exit(__doc__)
PACK = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "docs" / "explore" / "assets"
OUT.mkdir(parents=True, exist_ok=True)

ROOM = PACK / "1_Interiors/16x16/Room_Builder_subfiles"
SINGLES = PACK / "1_Interiors/16x16/Theme_Sorter_Singles"

# ---- floor, wall and border tiles: (name, sheet, column, row) in tile units ----
TILES = [
    # wood floor: a 3x2 block of variations so the floor doesn't look repetitive
    *[(f"floor{c}{r}", "Room_Builder_Floors_16x16.png", c, 12 + r) for r in range(2) for c in range(3)],
    # cream wall, 2 tiles tall: top and bottom
    ("wall_top", "Room_Builder_Walls_16x16.png", 1, 6),
    ("wall_bottom", "Room_Builder_Walls_16x16.png", 1, 7),
    # white border frame around the room (a 3x3 box: corners and edges)
    ("border_tl", "Room_Builder_borders_16x16.png", 6, 6),
    ("border_t", "Room_Builder_borders_16x16.png", 7, 6),
    ("border_tr", "Room_Builder_borders_16x16.png", 8, 6),
    ("border_l", "Room_Builder_borders_16x16.png", 6, 7),
    ("border_r", "Room_Builder_borders_16x16.png", 8, 7),
    ("border_bl", "Room_Builder_borders_16x16.png", 6, 8),
    ("border_b", "Room_Builder_borders_16x16.png", 7, 8),
    ("border_br", "Room_Builder_borders_16x16.png", 8, 8),
    # plain white fill: the top of the wall, seen from above
    ("wall_cap", "Room_Builder_borders_16x16.png", 10, 7),
]

# ---- furniture: (name, file inside Theme_Sorter_Singles, or a list of files to join side by side) ----
OBJECTS = [
    # PC tower, big monitor and router: two halves joined into one 64x48 object
    ("pc_setup", ["14_Basement_Singles/Basement_Singles_194.png", "14_Basement_Singles/Basement_Singles_195.png"]),
    ("bed", "4_Bedroom_Singles/Bedroom_Singles_217.png"),
    ("rug", "4_Bedroom_Singles/Bedroom_Singles_386.png"),
    ("robot1", "4_Bedroom_Singles/Bedroom_Singles_509.png"),
    ("robot2", "4_Bedroom_Singles/Bedroom_Singles_511.png"),
    ("robot3", "4_Bedroom_Singles/Bedroom_Singles_513.png"),
    ("bookshelf", "5_Classroom_and_Library_Singles/Classroom_and_library_Singles_43.png"),
    ("blackboard", "5_Classroom_and_Library_Singles/Classroom_and_library_Singles_36.png"),
    ("world_map", "5_Classroom_and_Library_Singles/Classroom_and_library_Singles_31.png"),
    ("pinboard", "5_Classroom_and_Library_Singles/Classroom_and_library_Singles_33.png"),
    ("globe", "5_Classroom_and_Library_Singles/Classroom_and_library_Singles_34.png"),
    ("plant", "2_Living_Room_Singles/Living_Room_Singles_13.png"),
    ("plant_big", "2_Living_Room_Singles/Living_Room_Singles_16.png"),
    ("floor_lamp", "2_Living_Room_Singles/Living_Room_Singles_87.png"),
]

# ---- player: built from the pack's character generator layers ----
# Layers are stacked body, eyes, outfit, hair (the order LimeZu's generator uses).
# The recolor maps swap the pack's colours for mine: black hair, black T-shirt and
# pants, light brown skin. Keys are colours in the original file, values the new ones.
CHARACTER = {
    "body": ("Bodies/16x16/Body_07.png", {
        "#f0ae80": "#d49a74", "#e6976d": "#c3845f", "#f5c796": "#e0b088", "#cb794d": "#a96845",
    }),
    "eyes": ("Eyes/16x16/Eyes_01.png", {}),
    "outfit": ("Outfits/16x16/Outfit_01_01.png", {
        "#9f74a8": "#45454a", "#805e8e": "#3d3d42",  # shirt (the stripes become plain)
        "#687253": "#33333b", "#5d6043": "#2b2b32",  # pants
        "#46465e": "#25252b", "#3a3a50": "#1c1c21",  # outlines of the clothes
    }),
    "hair": ("Hairstyles/16x16/Hairstyle_15_07.png", {
        "#647e99": "#66666f", "#566279": "#4b4b53", "#535662": "#3f3f46",
        "#46465e": "#2a2a30", "#3a3a50": "#1e1e23",
    }),
}
GENERATOR = PACK / "2_Characters/Character_Generator"


def find(folder: Path, name: str) -> Path:
    """File names in the pack aren't perfectly consistent in case, so match loosely."""
    p = folder / name
    if p.exists():
        return p
    sub, file = name.split("/")
    for d in folder.iterdir():
        if d.name.lower() == sub.lower():
            for f in d.iterdir():
                if f.name.lower() == file.lower():
                    return f
    sys.exit(f"Not found: {p}")


def pack(images: dict, width: int):
    """Simple shelf packing: place images left to right, start a new row when full."""
    x = y = row_h = 0
    rects = {}
    for name, im in images.items():
        if x + im.width > width:
            x, y, row_h = 0, y + row_h, 0
        rects[name] = (x, y, im.width, im.height)
        x += im.width
        row_h = max(row_h, im.height)
    sheet = Image.new("RGBA", (width, y + row_h))
    for name, (x, y, _, _) in rects.items():
        sheet.paste(images[name], (x, y))
    return sheet, rects


tiles = {n: Image.open(ROOM / f).convert("RGBA").crop((c * T, r * T, c * T + T, r * T + T)) for n, f, c, r in TILES}
tile_sheet, tile_rects = pack(tiles, 8 * T)
tile_sheet.save(OUT / "tiles.png", optimize=True)

def load_object(spec):
    parts = [Image.open(find(SINGLES, f)).convert("RGBA") for f in ([spec] if isinstance(spec, str) else spec)]
    joined = Image.new("RGBA", (sum(p.width for p in parts), max(p.height for p in parts)))
    x = 0
    for part in parts:
        joined.paste(part, (x, joined.height - part.height))
        x += part.width
    return joined


objects = {n: load_object(f) for n, f in OBJECTS}
obj_sheet, obj_rects = pack(objects, 160)
obj_sheet.save(OUT / "objects.png", optimize=True)

def hex_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def recolor(im, mapping):
    mapping = {hex_rgb(a): hex_rgb(b) for a, b in mapping.items()}
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in mapping:
                px[x, y] = (*mapping[(r, g, b)], a)
    return im


layers = [recolor(Image.open(GENERATOR / f).convert("RGBA"), m) for f, m in CHARACTER.values()]
player = Image.new("RGBA", layers[0].size)
for layer in layers:
    player.alpha_composite(layer.crop((0, 0) + player.size))
# keep idle (row 1) and walk (row 2): 6 frames x 4 directions, each frame 16x32
player.crop((0, 32, 24 * T, 96)).save(OUT / "player.png", optimize=True)

def js_block(rects):
    return "\n".join(f"    {json.dumps(n)}: {list(r)}," for n, r in rects.items())


(OUT / "atlas.js").write_text(
    "// Generated by tools/build_explore_assets.py. Do not edit by hand.\n"
    "// Each entry is [x, y, width, height] inside tiles.png or objects.png.\n"
    "export const ATLAS = {\n"
    f"  tiles: {{\n{js_block(tile_rects)}\n  }},\n"
    f"  objects: {{\n{js_block(obj_rects)}\n  }},\n"
    "};\n"
)
print(f"Wrote {len(tile_rects)} tiles, {len(obj_rects)} objects and player.png to {OUT}")
