#!/usr/bin/env python3
"""Generate a deterministic two-tier Gothic dungeon layout and PBR texture set."""
from __future__ import annotations

import argparse
import json
import math
import random
import struct
import zlib
from pathlib import Path

SEED_DEFAULT = 8042026
ROOM_COLS, ROOM_ROWS, ROOM_SIZE = 5, 2, 9
CELL = 6.0
FLOOR_Y = [0.0, 17.0]
WALL_HEIGHT = 10.5
WIDTH, DEPTH = ROOM_COLS * ROOM_SIZE, ROOM_ROWS * ROOM_SIZE


def png_rgb(path: Path, width: int, height: int, pixels: bytearray, channels: int = 3) -> None:
    def chunk(tag: bytes, payload: bytes) -> bytes:
        return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", zlib.crc32(tag + payload) & 0xFFFFFFFF)
    stride = width * channels
    raw = b"".join(b"\x00" + pixels[y * stride:(y + 1) * stride] for y in range(height))
    data = b"\x89PNG\r\n\x1a\n"
    data += chunk(b"IHDR", struct.pack(">2I5B", width, height, 8, 2 if channels == 3 else 0, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(raw, 8))
    data += chunk(b"IEND", b"")
    path.write_bytes(data)


def make_pbr_textures(out: Path, size: int = 256) -> None:
    """Create seamless stone albedo, tangent-space normal, roughness and AO maps."""
    albedo = bytearray(size * size * 3)
    rough = bytearray(size * size * 3)
    ao = bytearray(size * size * 3)
    heights = [0.0] * (size * size)
    for y in range(size):
        for x in range(size):
            i = y * size + x
            # Repeating dressed-stone courses, with granular and low-frequency variation.
            seam_x = min(x % 64, 64 - (x % 64))
            seam_y = min(y % 32, 32 - (y % 32))
            seam = 0.0 if seam_x < 2 or seam_y < 2 else 1.0
            n = (math.sin(x * 0.173 + math.sin(y * 0.043) * 3.1) + math.sin(y * 0.227 + x * 0.021) + math.sin((x + y) * 0.071)) / 6.0
            grain = math.sin(x * 1.71 + y * 2.13) * math.sin(y * 1.29 - x * 0.91) * 0.045
            h = 0.5 + n * 0.52 + grain
            heights[i] = h * seam
            shade = int(max(0, min(255, 74 + 28 * n + 16 * grain - (24 if seam == 0 else 0))))
            albedo[i * 3:i * 3 + 3] = bytes((shade, max(0, shade - 4), max(0, shade - 1)))
            rv = int(max(0, min(255, 205 + 16 * math.sin(x * 0.37 + y * 0.23) - (20 if seam == 0 else 0))))
            rough[i * 3:i * 3 + 3] = bytes((rv, rv, rv))
            av = int(max(0, min(255, 244 - (92 if seam == 0 else 0) - max(0, 12 - min(seam_x, seam_y) * 4))))
            ao[i * 3:i * 3 + 3] = bytes((av, av, av))
    normal = bytearray(size * size * 3)
    for y in range(size):
        ym, yp = (y - 1) % size, (y + 1) % size
        for x in range(size):
            xm, xp = (x - 1) % size, (x + 1) % size
            i = y * size + x
            dx = (heights[y * size + xp] - heights[y * size + xm]) * 4.0
            dy = (heights[yp * size + x] - heights[ym * size + x]) * 4.0
            nx, ny, nz = -dx, -dy, 1.0
            length = math.sqrt(nx * nx + ny * ny + nz * nz)
            normal[i * 3:i * 3 + 3] = bytes(int(max(0, min(255, round((v / length * 0.5 + 0.5) * 255)))) for v in (nx, ny, nz))
    png_rgb(out / "stone_albedo.png", size, size, albedo)
    png_rgb(out / "stone_normal.png", size, size, normal)
    png_rgb(out / "stone_roughness.png", size, size, rough)
    png_rgb(out / "stone_ao.png", size, size, ao)


def carve(grid: list[list[int]], x: int, z: int) -> None:
    if 0 <= z < len(grid) and 0 <= x < len(grid[0]):
        grid[z][x] = 0


def carve_l(grid: list[list[int]], a: tuple[int, int], b: tuple[int, int], rng: random.Random) -> None:
    x, z = a
    x2, z2 = b
    axes = [0, 1]
    rng.shuffle(axes)
    for axis in axes:
        if axis == 0:
            while x != x2:
                carve(grid, x, z)
                x += 1 if x2 > x else -1
        else:
            while z != z2:
                carve(grid, x, z)
                z += 1 if z2 > z else -1
    carve(grid, x2, z2)


def carve_portal_route(grid: list[list[int]], portal: tuple[int, int], anchor: tuple[int, int], rng: random.Random) -> None:
    """Reach a room portal through an off-centre dogleg instead of a centreline."""
    start = anchor
    px, pz = portal
    if px in (0, ROOM_SIZE - 1):
        inner_x = 1 if px == 0 else ROOM_SIZE - 2
        turn_z = max(1, min(ROOM_SIZE - 2, pz + (1 if pz < ROOM_SIZE // 2 else -1)))
        points = [start, (inner_x, start[1]), (inner_x, turn_z), portal]
    else:
        inner_z = 1 if pz == 0 else ROOM_SIZE - 2
        turn_x = max(1, min(ROOM_SIZE - 2, px + (1 if px < ROOM_SIZE // 2 else -1)))
        points = [start, (start[0], inner_z), (turn_x, inner_z), portal]
    for a, b in zip(points, points[1:]):
        carve_l(grid, a, b, rng)


def room_maze(seed: int) -> list[list[int]]:
    rng = random.Random(seed)
    g = [[1] * ROOM_SIZE for _ in range(ROOM_SIZE)]
    start = (1, 1)
    stack = [start]
    g[start[1]][start[0]] = 0
    while stack:
        x, z = stack[-1]
        dirs = [(x + 2, z), (x - 2, z), (x, z + 2), (x, z - 2)]
        rng.shuffle(dirs)
        nxt = next(((nx, nz) for nx, nz in dirs if 1 <= nx < ROOM_SIZE - 1 and 1 <= nz < ROOM_SIZE - 1 and g[nz][nx]), None)
        if nxt is None:
            stack.pop()
            continue
        nx, nz = nxt
        g[(z + nz) // 2][(x + nx) // 2] = 0
        g[nz][nx] = 0
        stack.append(nxt)
    # Add controlled cycles without erasing the characteristic dead ends.
    for z in range(1, ROOM_SIZE - 1):
        for x in range(1, ROOM_SIZE - 1):
            if g[z][x] and rng.random() < 0.12:
                open_n = sum(1 for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)) if g[z + dz][x + dx] == 0)
                if open_n >= 2:
                    g[z][x] = 0
    return g


def room_edges(seed: int) -> set[tuple[int, int]]:
    """Spanning-tree room graph plus nonadjacent-feeling loops on the 5x2 lattice."""
    rng = random.Random(seed)
    adj: dict[int, list[int]] = {i: [] for i in range(ROOM_COLS * ROOM_ROWS)}
    for r in range(ROOM_ROWS):
        for c in range(ROOM_COLS):
            i = r * ROOM_COLS + c
            if c + 1 < ROOM_COLS:
                adj[i].append(i + 1)
            if r + 1 < ROOM_ROWS:
                adj[i].append(i + ROOM_COLS)
    seen = {0}
    stack = [0]
    tree: set[tuple[int, int]] = set()
    while stack:
        node = stack[-1]
        choices = [n for n in adj[node] if n not in seen]
        if not choices:
            stack.pop()
            continue
        nxt = rng.choice(choices)
        seen.add(nxt)
        stack.append(nxt)
        tree.add(tuple(sorted((node, nxt))))
    candidates = [tuple(sorted((i, n))) for i, ns in adj.items() for n in ns if (tuple(sorted((i, n))) not in tree)]
    rng.shuffle(candidates)
    tree.update(candidates[:3])
    return tree


def portal_lane(seed: int, a: int, b: int, axis: str) -> int:
    """Pick a shared, non-central portal lane for one room-to-room edge."""
    edge = tuple(sorted((a, b)))
    rng = random.Random(seed * 1009 + edge[0] * 131 + edge[1] * 977 + (17 if axis == "x" else 31))
    return rng.choice((1, 2, 3, 5, 6, 7))


def portal_anchor(seed: int, room_id: int, other: int, axis: str) -> tuple[int, int]:
    """Choose an off-centre interior anchor for one end of a room connection."""
    edge = tuple(sorted((room_id, other)))
    rng = random.Random(seed * 1013 + room_id * 149 + other * 887 + edge[0] * 31 + (43 if axis == "x" else 71))
    return rng.choice(((2, 2), (6, 2), (2, 6), (6, 6)))


def grid_connected(grid: list[list[int]]) -> bool:
    walkable = {(x, z) for z, row in enumerate(grid) for x, value in enumerate(row) if value == 0}
    if not walkable:
        return False
    todo = [next(iter(walkable))]
    reached = {todo[0]}
    while todo:
        x, z = todo.pop()
        for nxt in ((x + 1, z), (x - 1, z), (x, z + 1), (x, z - 1)):
            if nxt in walkable and nxt not in reached:
                reached.add(nxt)
                todo.append(nxt)
    return reached == walkable


def break_long_straights(grid: list[list[int]], protected: set[tuple[int, int]], limit: int = 8) -> None:
    """Add safe internal pillars until no corridor runs through several rooms."""
    for _ in range(WIDTH * DEPTH):
        candidates: list[tuple[int, int, int]] = []
        for z in range(1, DEPTH - 1):
            x = 1
            while x < WIDTH - 1:
                if grid[z][x] != 0:
                    x += 1
                    continue
                start = x
                while x < WIDTH - 1 and grid[z][x] == 0:
                    x += 1
                if x - start > limit:
                    candidates.extend((abs((start + x - 1) // 2 - cx), cx, z) for cx in range(start + 1, x - 1))
        for x in range(1, WIDTH - 1):
            z = 1
            while z < DEPTH - 1:
                if grid[z][x] != 0:
                    z += 1
                    continue
                start = z
                while z < DEPTH - 1 and grid[z][x] == 0:
                    z += 1
                if z - start > limit:
                    candidates.extend((abs((start + z - 1) // 2 - cz), x, cz) for cz in range(start + 1, z - 1))
        candidates.sort()
        changed = False
        for _, x, z in candidates:
            if (x, z) in protected:
                continue
            degree = sum(grid[z + dz][x + dx] == 0 for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if degree < 2:
                continue
            grid[z][x] = 1
            if grid_connected(grid):
                changed = True
                break
            grid[z][x] = 0
        if not changed:
            return


def build_layout(seed: int) -> dict:
    all_rooms = []
    layers = []
    room_graphs = []
    for floor in range(2):
        graph_seed = seed + floor * 1009
        graph = room_edges(graph_seed)
        room_graphs.append(graph)
        rooms = []
        global_grid = [[1] * WIDTH for _ in range(DEPTH)]
        for room_id in range(ROOM_COLS * ROOM_ROWS):
            maze = room_maze(seed + floor * 50021 + room_id * 97)
            if floor == 0 and room_id == 0:
                for z in range(1, ROOM_SIZE - 1):
                    for x in range(1, ROOM_SIZE - 1):
                        carve(maze, x, z)
            if floor == 1 and room_id == ROOM_COLS * ROOM_ROWS - 1:
                for z in range(ROOM_SIZE // 2 - 2, ROOM_SIZE // 2 + 3):
                    for x in range(ROOM_SIZE // 2 - 2, ROOM_SIZE // 2 + 3):
                        carve(maze, x, z)
                for x in range(1, ROOM_SIZE // 2 + 1):
                    carve(maze, x, ROOM_SIZE // 2)
            # Connect distinct off-centre anchors to the portals selected by the room graph.
            row, col = divmod(room_id, ROOM_COLS)
            portal_pairs = []
            for a, b in sorted(graph):
                if a != room_id and b != room_id:
                    continue
                other = b if a == room_id else a
                orow, ocol = divmod(other, ROOM_COLS)
                if ocol > col:
                    portal_pairs.append((other, (ROOM_SIZE - 1, portal_lane(graph_seed, room_id, other, "x"))))
                elif ocol < col:
                    portal_pairs.append((other, (0, portal_lane(graph_seed, room_id, other, "x"))))
                elif orow > row:
                    portal_pairs.append((other, (portal_lane(graph_seed, room_id, other, "z"), ROOM_SIZE - 1)))
                else:
                    portal_pairs.append((other, (portal_lane(graph_seed, room_id, other, "z"), 0)))
            rng = random.Random(seed + floor * 7919 + room_id * 389)
            for other, portal in portal_pairs:
                axis = "x" if portal[0] in (0, ROOM_SIZE - 1) else "z"
                carve_portal_route(maze, portal, portal_anchor(graph_seed, room_id, other, axis), rng)
            # Reserved landings for three exterior staircases and the service lift.
            # The stairs deliberately attach to the west/east edges of rooms instead
            # of opening into their centres, so they become optional bypasses rather
            # than another straight corridor through the dungeon.
            stair_rooms = {0: (4, 1, 4, 6), 5: (4, 1, 4, 6), 4: (7, 1, 7, 6)}
            if room_id in stair_rooms:
                x0, z0, x1, z1 = stair_rooms[room_id]
                for zz in range(z0, z1 + 1):
                    carve(maze, x0, zz)
            if room_id == 8:
                carve(maze, 4, 4)
            for z in range(ROOM_SIZE):
                for x in range(ROOM_SIZE):
                    global_grid[row * ROOM_SIZE + z][col * ROOM_SIZE + x] = maze[z][x]
            rooms.append({"room": room_id, "row": row, "col": col, "grid": maze})
        # Carve the selected graph edges through the room-boundary cells.
        for a, b in graph:
            ar, ac = divmod(a, ROOM_COLS)
            br, bc = divmod(b, ROOM_COLS)
            if bc > ac:
                gx, gz = (ac + 1) * ROOM_SIZE - 1, ar * ROOM_SIZE + portal_lane(graph_seed, a, b, "x")
                carve(global_grid, gx, gz); carve(global_grid, gx + 1, gz)
            elif bc < ac:
                gx, gz = ac * ROOM_SIZE, ar * ROOM_SIZE + portal_lane(graph_seed, a, b, "x")
                carve(global_grid, gx, gz); carve(global_grid, gx - 1, gz)
            elif br > ar:
                gx, gz = ac * ROOM_SIZE + portal_lane(graph_seed, a, b, "z"), (ar + 1) * ROOM_SIZE - 1
                carve(global_grid, gx, gz); carve(global_grid, gx, gz + 1)
            else:
                gx, gz = ac * ROOM_SIZE + portal_lane(graph_seed, a, b, "z"), ar * ROOM_SIZE
                carve(global_grid, gx, gz); carve(global_grid, gx, gz - 1)
        layers.append({"index": floor, "y": FLOOR_Y[floor], "grid": global_grid, "room_graph": [list(e) for e in sorted(graph)]})
        all_rooms.append(rooms)

    # Guaranteed exterior stair and lift landings in both floors. Keep stair_x
    # aligned with each room's reserved local corridor so the landing never opens
    # into a partition. These are short side galleries, not map-wide corridors.
    lower, upper = layers[0]["grid"], layers[1]["grid"]
    stair_xy = [
        (4, 1),
        (4, ROOM_SIZE + 1),
        (WIDTH - 2, 1),
    ]
    for x, z in stair_xy:
        for grid in (layers[0]["grid"], layers[1]["grid"]):
            for zz in range(z, min(DEPTH - 1, z + 6)):
                carve(grid, x, zz)
            # A two-cell landing lip joins the outside flight to the room-side maze.
            for xx in range(max(1, x - 1), min(WIDTH - 1, x + 2)):
                carve(grid, xx, min(DEPTH - 2, z + 5))
    lift = (ROOM_SIZE * 3 + ROOM_SIZE // 2, ROOM_SIZE + ROOM_SIZE // 2)
    for grid in (lower, upper):
        for z in range(lift[1] - 1, lift[1] + 2):
            for x in range(lift[0] - 1, lift[0] + 2):
                carve(grid, x, z)

    # Reserve one closed-by-default shortcut per tier. Its floor is present,
    # while a separate gate collider keeps the passage locked until interaction.
    shortcut_candidates = []
    for floor, graph in enumerate(room_graphs):
        possible = []
        for r in range(ROOM_ROWS):
            for c in range(ROOM_COLS):
                a = r * ROOM_COLS + c
                if c + 1 < ROOM_COLS:
                    b = a + 1
                    if tuple(sorted((a, b))) not in graph:
                        possible.append((a, b, "east"))
                if r + 1 < ROOM_ROWS:
                    b = a + ROOM_COLS
                    if tuple(sorted((a, b))) not in graph:
                        possible.append((a, b, "south"))
        if possible:
            a, b, side = possible[0]
            row, col = divmod(a, ROOM_COLS)
            if side == "east":
                gate_x = (col + 1) * ROOM_SIZE
                gate_z = row * ROOM_SIZE + ROOM_SIZE // 2
                carve_l(layers[floor]["grid"], (col * ROOM_SIZE + ROOM_SIZE // 2, gate_z), (gate_x - 1, gate_z), random.Random(seed + floor * 31 + a))
                carve_l(layers[floor]["grid"], (gate_x + ROOM_SIZE // 2, gate_z), (gate_x, gate_z), random.Random(seed + floor * 47 + b))
                world_x, world_z, axis = -135.0 + gate_x * CELL, -54.0 + (gate_z + 0.5) * CELL, "x"
            else:
                gate_x = col * ROOM_SIZE + ROOM_SIZE // 2
                gate_z = (row + 1) * ROOM_SIZE
                carve_l(layers[floor]["grid"], (gate_x, row * ROOM_SIZE + ROOM_SIZE // 2), (gate_x, gate_z - 1), random.Random(seed + floor * 31 + a))
                carve_l(layers[floor]["grid"], (gate_x, gate_z + ROOM_SIZE // 2), (gate_x, gate_z), random.Random(seed + floor * 47 + b))
                world_x, world_z, axis = -135.0 + (gate_x + 0.5) * CELL, -54.0 + gate_z * CELL, "z"
            shortcut_candidates.append({
                "id": f"shortcut_f{floor}", "floor": floor, "rooms": [a, b], "side": side,
                "locked": True, "opens_from": "far_side", "axis": axis,
                "grid_x": gate_x, "grid_z": gate_z,
                "world_x": world_x, "world_z": world_z,
            })

    protected_by_floor = [set(), set()]
    for x, z in stair_xy:
        protected_by_floor[0].add((x, z))
        protected_by_floor[1].add((x, z))
    protected_by_floor[0].update((x, z) for x in range(lift[0] - 1, lift[0] + 2) for z in range(lift[1] - 1, lift[1] + 2))
    # Keep the boss arena's open interior intact; the approach corridor is still
    # subject to the straight-run guard.
    protected_by_floor[1].update(
        (ROOM_SIZE * 4 + x, ROOM_SIZE + z)
        for x in range(2, 7)
        for z in range(2, 7)
    )
    for floor in range(2):
        break_long_straights(layers[floor]["grid"], protected_by_floor[floor])

    # Write the final global edits back into the per-room grids, so Blender and runtime agree.
    for floor in range(2):
        for room in all_rooms[floor]:
            r, c = room["row"], room["col"]
            room["grid"] = [layers[floor]["grid"][r * ROOM_SIZE + z][c * ROOM_SIZE:(c + 1) * ROOM_SIZE] for z in range(ROOM_SIZE)]

    # No global bridge route: the former upper-floor X made it possible to sprint
    # from spawn to the final room while ignoring the room graph.  Bridges are now
    # reserved for authored/local crossings only, while the exterior stairs provide
    # the meaningful alternative floor-to-floor route.
    bridge_cells = []
    crossing_cells = []
    dead_ends = []
    for floor, layer in enumerate(layers):
        grid = layer["grid"]
        for z in range(1, DEPTH - 1):
            for x in range(1, WIDTH - 1):
                if grid[z][x] == 0:
                    degree = sum(grid[z + dz][x + dx] == 0 for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                    if degree == 1:
                        dead_ends.append([floor, x, z])

    for floor, layer in enumerate(layers):
        walkable = {(x, z) for z, row in enumerate(layer["grid"]) for x, v in enumerate(row) if v == 0}
        if not walkable:
            raise ValueError(f"floor {floor} has no walkable cells")
        todo = [next(iter(walkable))]
        reached = {todo[0]}
        while todo:
            x, z = todo.pop()
            for nxt in ((x + 1, z), (x - 1, z), (x, z + 1), (x, z - 1)):
                if nxt in walkable and nxt not in reached:
                    reached.add(nxt)
                    todo.append(nxt)
        if reached != walkable:
            raise ValueError(f"floor {floor} has {len(walkable - reached)} unreachable walkable cells")
    for stair in stair_xy:
        if any(layers[f]["grid"][stair[1]][stair[0]] != 0 for f in (0, 1)):
            raise ValueError(f"stair landing {stair} is not walkable on both tiers")
    staircases = []
    for i, (x, z) in enumerate(stair_xy):
        staircases.append({"id": f"stair_{i+1}", "x": (x + 0.5) * CELL - 135.0, "z": z * CELL - 54.0, "lower_y": 0.0, "upper_y": 17.0, "run": 28.0, "width": 4.8, "axis": "z"})
    return {
        "schema": "bb-dungeon-layout/1", "seed": seed,
        "visual_mode": "procedural",
        "world": {"origin_x": -135.0, "origin_z": -54.0, "cell_size": CELL, "width_cells": WIDTH, "depth_cells": DEPTH, "room_cols": ROOM_COLS, "room_rows": ROOM_ROWS, "room_size": ROOM_SIZE, "wall_height": WALL_HEIGHT, "floor_levels": FLOOR_Y},
        "layers": layers, "rooms": all_rooms,
        "bridge_cells": [list(p) for p in bridge_cells], "crossings": crossing_cells,
        "staircases": staircases, "lift": {"x": (lift[0] + 0.5) * CELL - 135.0, "z": (lift[1] + 0.5) * CELL - 54.0, "lower_y": 0.0, "upper_y": 17.0},
        "shortcuts": shortcut_candidates,
        "dead_end_candidates": dead_ends,
        "notes": "Deterministic DFS room mazes with graph cycles, staggered dogleg portals, retained dead ends, safe straight-run breaks, and three exterior stair bypasses; no global cross corridor."
    }


def write_textures(out: Path) -> None:
    tex = out / "textures"
    tex.mkdir(parents=True, exist_ok=True)
    make_pbr_textures(tex)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="assets/levels/spider-castle/generated")
    parser.add_argument("--js-out", default=str(Path(__file__).resolve().parents[2] / "js/data/dungeon-layout.js"))
    parser.add_argument("--seed", type=int, default=SEED_DEFAULT)
    args = parser.parse_args()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    layout = build_layout(args.seed)
    (out / "dungeon-layout.json").write_text(json.dumps(layout, indent=2), encoding="utf-8")
    compact = json.dumps(layout, separators=(",", ":"), ensure_ascii=True)
    js_out=Path(args.js_out).resolve()
    js_out.parent.mkdir(parents=True,exist_ok=True)
    js_out.write_text("window.BB_GENERATED_DUNGEON_LAYOUT=" + compact + ";\n", encoding="utf-8")
    write_textures(out)
    print(f"Wrote {out / 'dungeon-layout.json'} ({len(layout['bridge_cells'])} bridge cells, seed {args.seed})")


if __name__ == "__main__":
    main()
