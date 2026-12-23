import { TILE, generateDungeon, isWalkable, computeVisibility } from "./dungeon.js";
import { createPlayer, populateFloor, stepEnemyAI } from "./entities.js";
import { drawCutscene, drawHUD, drawOverlayScreen } from "./hud.js";
import { UI_COLORS } from "../engine/palette.js";

export class DungeonGame {
  constructor({ sprites, audio, camera, onModeChange }) {
    this.sprites = sprites;
    this.audio = audio;
    this.camera = camera;
    this.onModeChange = onModeChange || (() => {});

    this.maxFloors = 4;
    this.mode = "MENU"; // MENU | INTRO | PLAYING | GAMEOVER | VICTORY
    this.introBeat = 0;
    this.animClock = 0;
    this.floatingTexts = [];
    this.wardenDefeated = false;
    this.resetRun("MENU");
  }

  setMode(nextMode) {
    this.mode = nextMode;
    if (nextMode === "MENU") {
      this.audio.setMusicMode("MENU");
    } else if (nextMode === "INTRO") {
      this.introBeat = 0;
      this.audio.setMusicMode("MENU");
    } else if (nextMode === "PLAYING") {
      this.audio.setMusicMode(this.floorNumber === this.maxFloors && !this.wardenDefeated ? "BOSS" : "CRYPT");
    }
    this.onModeChange(nextMode);
  }

  startIntro() {
    this.resetRun("INTRO");
    this.audio.unlock();
    this.audio.playPickup();
  }

  resetRun(targetMode = "PLAYING") {
    this.floorNumber = 1;
    this.turns = 0;
    this.wardenDefeated = false;
    this.floatingTexts = [];
    this.dungeon = generateDungeon(this.floorNumber);
    this.player = createPlayer(this.dungeon.spawn.x, this.dungeon.spawn.y);
    const spawned = populateFloor(this.dungeon, this.floorNumber, this.maxFloors);
    this.enemies = spawned.enemies;
    this.items = spawned.items;
    this.message = "Objective: Recover the Sunstone Seal on B1.";
    computeVisibility(this.dungeon, this.player.x, this.player.y);
    this.camera.snapTo(this.player.x, this.player.y, this.dungeon.width, this.dungeon.height);
    this.setMode(targetMode);
  }

  #advanceFloor() {
    this.floorNumber += 1;
    this.dungeon = generateDungeon(this.floorNumber);
    this.player.x = this.dungeon.spawn.x;
    this.player.y = this.dungeon.spawn.y;
    const spawned = populateFloor(this.dungeon, this.floorNumber, this.maxFloors);
    this.enemies = spawned.enemies;
    this.items = spawned.items;
    this.floatingTexts = [];
    this.audio.playDescend();
    this.audio.setMusicMode(this.floorNumber === this.maxFloors ? "BOSS" : "CRYPT");

    this.message =
      this.floorNumber === this.maxFloors
        ? "B4 Sanctum: Slay the Ember Warden, then ignite the Brazier!"
        : `Descended to B${this.floorNumber}. Seek the floor Relic Seal.`;

    computeVisibility(this.dungeon, this.player.x, this.player.y);
    this.camera.snapTo(this.player.x, this.player.y, this.dungeon.width, this.dungeon.height);
  }

  handleAction(action) {
    if (!action) return;

    if (action === "MUTE") {
      const muted = this.audio.toggleMute();
      this.message = muted ? "Audio muted." : "Audio enabled.";
      return;
    }

    if (this.mode === "MENU") {
      if (action === "INTERACT") {
        this.startIntro();
      }
      return;
    }

    if (this.mode === "INTRO") {
      if (action === "INTERACT") {
        this.introBeat += 1;
        this.audio.playStep();
        if (this.introBeat >= 3) {
          this.setMode("PLAYING");
          this.message = "Torch lit. Find B1's Relic Seal and reach the stairs.";
        }
      }
      return;
    }

    if (this.mode === "GAMEOVER" || this.mode === "VICTORY") {
      if (action === "RESTART" || action === "INTERACT") {
        this.resetRun("PLAYING");
        this.audio.playPickup();
      }
      return;
    }

    if (action === "RESTART") {
      this.resetRun("PLAYING");
      return;
    }

    if (action === "POTION") {
      this.#usePotion();
      return;
    }

    if (action === "INTERACT") {
      const tile = this.dungeon.tiles[this.player.y][this.player.x];
      if (tile === TILE.STAIRS && this.floorNumber < this.maxFloors) {
        this.#advanceFloor();
      } else if (tile === TILE.BRAZIER) {
        if (!this.wardenDefeated) {
          this.message = "The Ember Warden guards the Brazier! Defeat it first.";
        } else {
          this.dungeon.brazierLit = true;
          this.audio.playVictory();
          this.setMode("VICTORY");
        }
      } else {
        this.message = "Nothing to interact with here.";
      }
      return;
    }

    const dirMap = {
      MOVE_UP: [0, -1],
      MOVE_DOWN: [0, 1],
      MOVE_LEFT: [-1, 0],
      MOVE_RIGHT: [1, 0]
    };

    const delta = dirMap[action];
    if (delta) {
      this.#attemptPlayerTurn(delta[0], delta[1]);
    }
  }

  #usePotion() {
    if (this.player.potions <= 0) {
      this.message = "No crimson draughts left!";
      return;
    }
    if (this.player.hp >= this.player.maxHp) {
      this.message = "Already at full vitality.";
      return;
    }
    this.player.potions -= 1;
    const heal = 14;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    this.audio.playHeal();
    this.#spawnFloatingText(this.player.x, this.player.y, `+${heal}`, "#7ec488");
    this.message = `Drank draught (+${heal} HP).`;
    this.#runEnemyTurn();
  }

  #attemptPlayerTurn(dx, dy) {
    const tx = this.player.x + dx;
    const ty = this.player.y + dy;

    const targetEnemy = this.enemies.find((e) => e.hp > 0 && e.x === tx && e.y === ty);
    if (targetEnemy) {
      this.turns += 1;
      this.player.bumpX = dx * 5;
      this.player.bumpY = dy * 5;

      const dmg = Math.max(1, this.player.atk - targetEnemy.def + (Math.random() < 0.25 ? 1 : 0));
      targetEnemy.hp -= dmg;
      targetEnemy.flashTimer = 0.14;
      this.audio.playHit();
      this.camera.triggerShake(1.5, 0.1);
      this.#spawnFloatingText(targetEnemy.x, targetEnemy.y, `-${dmg}`, "#f2cf66");

      if (targetEnemy.hp <= 0) {
        this.audio.playKill();
        this.player.xp += targetEnemy.xp;
        this.message = `Slew ${targetEnemy.name} (+${targetEnemy.xp} XP)!`;
        this.#checkLevelUp();

        if (targetEnemy.isBoss) {
          this.wardenDefeated = true;
          this.audio.setMusicMode("CRYPT");
          this.message = "Warden slain! Step onto the Brazier & press ENTER.";
        }
      } else {
        this.message = `Hit ${targetEnemy.name} for ${dmg} (${targetEnemy.hp}/${targetEnemy.maxHp}).`;
      }

      this.#runEnemyTurn();
      return;
    }

    if (!isWalkable(this.dungeon, tx, ty)) {
      this.message = "Cold stone blocks the path.";
      return;
    }

    this.turns += 1;
    this.player.x = tx;
    this.player.y = ty;
    this.audio.playStep();

    this.#collectItemAt(tx, ty);

    const tile = this.dungeon.tiles[ty][tx];
    if (tile === TILE.STAIRS) {
      this.message = "Golden stairs descend. Press ENTER.";
    } else if (tile === TILE.BRAZIER) {
      this.message = this.wardenDefeated
        ? "Sanctum Brazier ready! Press ENTER to rekindle."
        : "Defeat the Ember Warden to ignite the Brazier.";
    }

    computeVisibility(this.dungeon, this.player.x, this.player.y);
    this.camera.snapTo(this.player.x, this.player.y, this.dungeon.width, this.dungeon.height);
    this.#runEnemyTurn();
  }

  #collectItemAt(x, y) {
    const idx = this.items.findIndex((it) => it.x === x && it.y === y);
    if (idx === -1) return;

    const item = this.items[idx];
    this.items.splice(idx, 1);

    if (item.kind === "relic_seal") {
      this.player.relics.push(item.relicName || "Relic Seal");
      this.audio.playRelic();
      this.#spawnFloatingText(x, y, "RELIC!", "#f2cf66");
      this.message = `Recovered ${item.relicName}! (${this.player.relics.length}/3)`;
      return;
    }

    this.audio.playPickup();
    if (item.kind === "potion") {
      this.player.potions += 1;
      this.#spawnFloatingText(x, y, "+POTION", "#e06d38");
      this.message = "Found a Crimson Draught!";
    } else if (item.kind === "chest") {
      const goldFound = 15 + this.floorNumber * 10;
      this.player.gold += goldFound;
      this.#spawnFloatingText(x, y, `+${goldFound} AU`, "#f2cf66");
      this.message = `Opened reliquary (+${goldFound} Gold).`;
    } else if (item.kind === "relic_sword") {
      this.player.atk += 2;
      this.player.weaponTier += 1;
      this.#spawnFloatingText(x, y, "+2 ATK", "#9fb1c2");
      this.message = "Claimed tempered blade (+2 ATK)!";
    }
  }

  #checkLevelUp() {
    while (this.player.xp >= this.player.nextXp) {
      this.player.xp -= this.player.nextXp;
      this.player.level += 1;
      this.player.nextXp = Math.round(this.player.nextXp * 1.45);
      this.player.maxHp += 6;
      this.player.hp = this.player.maxHp;
      this.player.atk += 1;
      if (this.player.level % 2 === 0) this.player.def += 1;
      this.#spawnFloatingText(this.player.x, this.player.y, "LEVEL UP!", "#f2cf66");
      this.message = `Ascended to Level ${this.player.level}! Vitality restored.`;
    }
  }

  #runEnemyTurn() {
    stepEnemyAI(this.dungeon, this.player, this.enemies, {
      onEnemyAttack: (enemy) => {
        const dmg = Math.max(1, enemy.atk - this.player.def);
        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.player.flashTimer = 0.16;
        this.audio.playHurt();
        this.camera.triggerShake(2.5, 0.14);
        this.#spawnFloatingText(this.player.x, this.player.y, `-${dmg}`, "#de6435");
        this.message = `${enemy.name} strikes for ${dmg}!`;

        if (this.player.hp <= 0) {
          this.setMode("GAMEOVER");
        }
      }
    });
  }

  #spawnFloatingText(gridX, gridY, text, color) {
    this.floatingTexts.push({
      x: gridX * 16 + 8,
      y: gridY * 16,
      text,
      color,
      life: 0.75
    });
  }

  update(dt) {
    this.animClock += dt;
    this.camera.update(dt);

    this.player.bumpX *= 0.65;
    this.player.bumpY *= 0.65;
    if (this.player.flashTimer > 0) this.player.flashTimer = Math.max(0, this.player.flashTimer - dt);

    for (const enemy of this.enemies) {
      enemy.bumpX *= 0.65;
      enemy.bumpY *= 0.65;
      if (enemy.flashTimer > 0) enemy.flashTimer = Math.max(0, enemy.flashTimer - dt);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 14 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  render(ctx) {
    if (this.mode === "INTRO") {
      drawCutscene(ctx, this.introBeat, this.animClock);
      return;
    }

    ctx.fillStyle = UI_COLORS.bgDark;
    ctx.fillRect(0, 0, 320, 240);

    const frameIdx = Math.floor(this.animClock * 3.5) % 2;
    const { ox, oy } = this.camera.getRenderOffset();

    ctx.save();
    ctx.translate(ox, oy);

    // 1. Tiles + fog of war
    for (let y = 0; y < this.dungeon.height; y++) {
      for (let x = 0; x < this.dungeon.width; x++) {
        if (!this.dungeon.explored[y][x]) continue;

        const tile = this.dungeon.tiles[y][x];
        const v = this.dungeon.variant[y][x];
        let spriteName = v ? "floor_1" : "floor_0";
        if (tile === TILE.WALL) spriteName = v ? "wall_moss" : "wall_0";
        if (tile === TILE.STAIRS) spriteName = "stairs";
        if (tile === TILE.BRAZIER) spriteName = `brazier_${frameIdx}`;

        const img = this.sprites.get(spriteName);
        if (img) {
          ctx.drawImage(img, x * 16, y * 16);
        }

        if (!this.dungeon.visible[y][x]) {
          ctx.fillStyle = UI_COLORS.fogMemory;
          ctx.fillRect(x * 16, y * 16, 16, 16);
        }
      }
    }

    // 2. Wall torches
    const torchImg = this.sprites.get(`torch_${frameIdx}`);
    for (const t of this.dungeon.torches) {
      if (this.dungeon.visible[t.y][t.x] && torchImg) {
        ctx.drawImage(torchImg, t.x * 16, t.y * 16);
      }
    }

    // 3. Items & Relic Seals
    for (const item of this.items) {
      if (!this.dungeon.visible[item.y][item.x]) continue;
      const img = this.sprites.get(item.kind);
      if (img) {
        const bob = frameIdx === 1 ? -1 : 0;
        ctx.drawImage(img, item.x * 16, item.y * 16 + bob);
      }
    }

    // 4. Enemies
    for (const enemy of this.enemies) {
      if (enemy.hp <= 0 || !this.dungeon.visible[enemy.y][enemy.x]) continue;
      const img = this.sprites.get(`${enemy.spriteBase}_${frameIdx}`);
      if (img) {
        const px = Math.round(enemy.x * 16 + enemy.bumpX);
        const py = Math.round(enemy.y * 16 + enemy.bumpY);
        ctx.drawImage(img, px, py);

        if (enemy.hp < enemy.maxHp) {
          ctx.fillStyle = "#110d10";
          ctx.fillRect(px + 2, py - 3, 12, 2);
          ctx.fillStyle = "#d9573b";
          ctx.fillRect(px + 2, py - 3, Math.max(1, Math.round((12 * enemy.hp) / enemy.maxHp)), 2);
        }
      }
    }

    // 5. Hero
    const heroImg = this.sprites.get(`hero_${frameIdx}`);
    if (heroImg) {
      const px = Math.round(this.player.x * 16 + this.player.bumpX);
      const py = Math.round(this.player.y * 16 + this.player.bumpY);
      ctx.drawImage(heroImg, px, py);
    }

    // 6. Floating combat numbers
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    for (const ft of this.floatingTexts) {
      ctx.fillStyle = "#110d10";
      ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }
    ctx.textAlign = "left";

    ctx.restore();

    // 7. HUD & end modals
    drawHUD(ctx, {
      player: this.player,
      floorNumber: this.floorNumber,
      maxFloors: this.maxFloors,
      message: this.message,
      muted: this.audio.muted,
      musicEnabled: this.audio.musicEnabled,
      wardenDefeated: this.wardenDefeated,
      brazierLit: this.dungeon.brazierLit
    });

    if (this.mode === "GAMEOVER" || this.mode === "VICTORY") {
      drawOverlayScreen(ctx, this.mode, {
        player: this.player,
        floorNumber: this.floorNumber,
        turns: this.turns
      });
    }
  }
}
