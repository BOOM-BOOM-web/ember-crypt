import { isWalkable } from "./dungeon.js";

const RELIC_NAMES = {
  1: "Sunstone Seal",
  2: "Ash-Iron Signet",
  3: "Cinder Chalice"
};

const ENEMY_ARCHETYPES = {
  slime: {
    name: "Mire Slime",
    spriteBase: "slime",
    maxHp: 9,
    atk: 3,
    def: 0,
    xp: 12,
    aggroRange: 5
  },
  skeleton: {
    name: "Crypt Boneguard",
    spriteBase: "skeleton",
    maxHp: 14,
    atk: 5,
    def: 1,
    xp: 22,
    aggroRange: 6
  },
  wraith: {
    name: "Ash Wraith",
    spriteBase: "wraith",
    maxHp: 18,
    atk: 7,
    def: 1,
    xp: 34,
    aggroRange: 7
  },
  warden: {
    name: "Ember Warden",
    spriteBase: "warden",
    maxHp: 44,
    atk: 9,
    def: 2,
    xp: 120,
    aggroRange: 10,
    isBoss: true
  }
};

export function createPlayer(x, y) {
  return {
    x,
    y,
    hp: 30,
    maxHp: 30,
    atk: 6,
    def: 1,
    level: 1,
    xp: 0,
    nextXp: 35,
    potions: 2,
    gold: 0,
    relics: [],
    weaponTier: 1,
    bumpX: 0,
    bumpY: 0,
    flashTimer: 0
  };
}

export function populateFloor(dungeon, floorNumber, maxFloors = 4) {
  const enemies = [];
  const items = [];

  for (let i = 1; i < dungeon.rooms.length; i++) {
    const room = dungeon.rooms[i];
    const isFinalExitRoom = i === dungeon.rooms.length - 1 && floorNumber === maxFloors;

    if (isFinalExitRoom) {
      enemies.push(spawnEnemy("warden", room.cx, room.cy, floorNumber));
      items.push({ x: room.x + 1, y: room.y + 1, kind: "potion" });
      continue;
    }

    const count = floorNumber >= 2 && Math.random() < 0.45 ? 2 : 1;
    for (let c = 0; c < count; c++) {
      const ex = room.x + 1 + ((c * 2) % Math.max(1, room.w - 2));
      const ey = room.y + 1 + (c % Math.max(1, room.h - 2));
      if (ex === dungeon.exit.x && ey === dungeon.exit.y) continue;

      const type = pickEnemyType(floorNumber);
      enemies.push(spawnEnemy(type, ex, ey, floorNumber));
    }

    const roll = Math.random();
    const ix = room.x + room.w - 2;
    const iy = room.y + 1;
    if (ix !== dungeon.exit.x || iy !== dungeon.exit.y) {
      if (roll < 0.34) {
        items.push({ x: ix, y: iy, kind: "potion" });
      } else if (roll < 0.68) {
        items.push({ x: ix, y: iy, kind: "chest" });
      } else if (roll < 0.85) {
        items.push({ x: ix, y: iy, kind: "relic_sword" });
      }
    }
  }

  // Guarantee one floor Relic Seal on B1-B3 so the player has a clear quest objective
  if (floorNumber < maxFloors) {
    const relicRoom = dungeon.rooms[Math.max(1, Math.floor(dungeon.rooms.length / 2))];
    items.push({
      x: relicRoom.cx,
      y: relicRoom.cy,
      kind: "relic_seal",
      relicName: RELIC_NAMES[floorNumber] || "Ancient Seal"
    });
  }

  return { enemies, items };
}

function pickEnemyType(floorNumber) {
  const r = Math.random();
  if (floorNumber === 1) return r < 0.65 ? "slime" : "skeleton";
  if (floorNumber === 2) return r < 0.3 ? "slime" : r < 0.8 ? "skeleton" : "wraith";
  return r < 0.45 ? "skeleton" : "wraith";
}

function spawnEnemy(type, x, y, floorNumber) {
  const base = ENEMY_ARCHETYPES[type];
  const scale = 1 + (floorNumber - 1) * 0.16;
  const maxHp = Math.round(base.maxHp * scale);
  return {
    type,
    name: base.name,
    spriteBase: base.spriteBase,
    x,
    y,
    hp: maxHp,
    maxHp,
    atk: Math.round(base.atk * scale),
    def: base.def,
    xp: base.xp,
    aggroRange: base.aggroRange,
    isBoss: Boolean(base.isBoss),
    bumpX: 0,
    bumpY: 0,
    flashTimer: 0
  };
}

export function stepEnemyAI(dungeon, player, enemies, callbacks) {
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.abs(dx) + Math.abs(dy);

    if (dist === 1) {
      enemy.bumpX = dx * 4;
      enemy.bumpY = dy * 4;
      callbacks.onEnemyAttack(enemy);
      continue;
    }

    if (dist <= enemy.aggroRange && dungeon.visible[enemy.y][enemy.x]) {
      const stepX = dx === 0 ? 0 : dx > 0 ? 1 : -1;
      const stepY = dy === 0 ? 0 : dy > 0 ? 1 : -1;

      const candidates =
        Math.abs(dx) >= Math.abs(dy)
          ? [
              { x: enemy.x + stepX, y: enemy.y },
              { x: enemy.x, y: enemy.y + stepY }
            ]
          : [
              { x: enemy.x, y: enemy.y + stepY },
              { x: enemy.x + stepX, y: enemy.y }
            ];

      for (const next of candidates) {
        if (next.x === player.x && next.y === player.y) continue;
        if (!isWalkable(dungeon, next.x, next.y)) continue;
        const occupied = enemies.some(
          (other) => other !== enemy && other.hp > 0 && other.x === next.x && other.y === next.y
        );
        if (!occupied) {
          enemy.x = next.x;
          enemy.y = next.y;
          break;
        }
      }
    }
  }
}
