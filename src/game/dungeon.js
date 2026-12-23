export const TILE = {
  WALL: 0,
  FLOOR: 1,
  STAIRS: 2,
  BRAZIER: 3
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateDungeon(floorNumber, width = 34, height = 26) {
  const tiles = Array.from({ length: height }, () => Array(width).fill(TILE.WALL));
  const variant = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => (Math.random() < 0.25 ? 1 : 0))
  );
  const explored = Array.from({ length: height }, () => Array(width).fill(false));
  const visible = Array.from({ length: height }, () => Array(width).fill(false));

  const rooms = [];
  const maxRooms = 8 + Math.min(4, floorNumber);

  for (let attempt = 0; attempt < 65 && rooms.length < maxRooms; attempt++) {
    const rw = randInt(4, 7);
    const rh = randInt(4, 6);
    const rx = randInt(1, width - rw - 2);
    const ry = randInt(1, height - rh - 2);

    const candidate = {
      x: rx,
      y: ry,
      w: rw,
      h: rh,
      cx: Math.floor(rx + rw / 2),
      cy: Math.floor(ry + rh / 2)
    };

    const overlaps = rooms.some(
      (r) =>
        candidate.x - 1 < r.x + r.w &&
        candidate.x + candidate.w + 1 > r.x &&
        candidate.y - 1 < r.y + r.h &&
        candidate.y + candidate.h + 1 > r.y
    );

    if (overlaps) continue;

    for (let y = candidate.y; y < candidate.y + candidate.h; y++) {
      for (let x = candidate.x; x < candidate.x + candidate.w; x++) {
        tiles[y][x] = TILE.FLOOR;
      }
    }

    if (rooms.length > 0) {
      const prev = rooms[rooms.length - 1];
      carveCorridor(tiles, prev.cx, prev.cy, candidate.cx, candidate.cy);
    }

    rooms.push(candidate);
  }

  const startRoom = rooms[0];
  const exitRoom = rooms[rooms.length - 1];

  if (floorNumber < 4) {
    tiles[exitRoom.cy][exitRoom.cx] = TILE.STAIRS;
  } else {
    // B4 Sanctum Brazier: goal after defeating the Ember Warden
    tiles[exitRoom.cy][exitRoom.cx] = TILE.BRAZIER;
  }

  const torches = [];
  for (const room of rooms) {
    if (Math.random() < 0.75) {
      torches.push({ x: room.x, y: room.y });
    }
    if (Math.random() < 0.55) {
      torches.push({ x: room.x + room.w - 1, y: room.y + room.h - 1 });
    }
  }

  return {
    floorNumber,
    width,
    height,
    tiles,
    variant,
    explored,
    visible,
    rooms,
    torches,
    spawn: { x: startRoom.cx, y: startRoom.cy },
    exit: { x: exitRoom.cx, y: exitRoom.cy },
    brazierLit: false
  };
}

function carveCorridor(tiles, x1, y1, x2, y2) {
  let x = x1;
  let y = y1;
  if (Math.random() < 0.5) {
    while (x !== x2) {
      tiles[y][x] = TILE.FLOOR;
      x += x < x2 ? 1 : -1;
    }
    while (y !== y2) {
      tiles[y][x] = TILE.FLOOR;
      y += y < y2 ? 1 : -1;
    }
  } else {
    while (y !== y2) {
      tiles[y][x] = TILE.FLOOR;
      y += y < y2 ? 1 : -1;
    }
    while (x !== x2) {
      tiles[y][x] = TILE.FLOOR;
      x += x < x2 ? 1 : -1;
    }
  }
  tiles[y][x] = TILE.FLOOR;
}

export function isWalkable(dungeon, x, y) {
  if (x < 0 || y < 0 || x >= dungeon.width || y >= dungeon.height) return false;
  return dungeon.tiles[y][x] !== TILE.WALL;
}

export function computeVisibility(dungeon, originX, originY, radius = 6) {
  for (let y = 0; y < dungeon.height; y++) {
    for (let x = 0; x < dungeon.width; x++) {
      dungeon.visible[y][x] = false;
    }
  }

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy > radius * radius) continue;
      const tx = originX + dx;
      const ty = originY + dy;
      if (tx < 0 || ty < 0 || tx >= dungeon.width || ty >= dungeon.height) continue;

      if (hasLineOfSight(dungeon, originX, originY, tx, ty)) {
        dungeon.visible[ty][tx] = true;
        dungeon.explored[ty][tx] = true;
      }
    }
  }
}

function hasLineOfSight(dungeon, x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  let sx = x0 < x1 ? 1 : -1;
  let sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  let cx = x0;
  let cy = y0;

  while (true) {
    if (cx === x1 && cy === y1) return true;
    if ((cx !== x0 || cy !== y0) && dungeon.tiles[cy][cx] === TILE.WALL) {
      return false;
    }
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy += sy;
    }
  }
}
