import { UI_COLORS } from "../engine/palette.js";

export function drawHUD(ctx, state) {
  const { player, floorNumber, maxFloors, message, muted } = state;

  // Top translucent stone bar
  ctx.fillStyle = UI_COLORS.panelBg;
  ctx.fillRect(0, 0, 320, 22);
  ctx.fillStyle = UI_COLORS.panelBorder;
  ctx.fillRect(0, 21, 320, 1);

  ctx.font = "bold 8px monospace";
  ctx.textBaseline = "top";

  // HP Bar
  ctx.fillStyle = UI_COLORS.parchment;
  ctx.fillText("HP", 6, 4);

  const barX = 22;
  const barY = 4;
  const barW = 54;
  const barH = 7;
  ctx.fillStyle = UI_COLORS.hpBg;
  ctx.fillRect(barX, barY, barW, barH);

  const hpRatio = Math.max(0, player.hp / player.maxHp);
  ctx.fillStyle = hpRatio < 0.35 ? UI_COLORS.hpLow : UI_COLORS.hpFull;
  ctx.fillRect(barX + 1, barY + 1, Math.round((barW - 2) * hpRatio), barH - 2);

  ctx.fillStyle = UI_COLORS.parchment;
  ctx.fillText(`${player.hp}/${player.maxHp}`, 24, 12);

  // Stats
  ctx.fillStyle = UI_COLORS.goldBright;
  ctx.fillText(`LV.${player.level}`, 84, 4);
  ctx.fillStyle = UI_COLORS.parchment;
  ctx.fillText(`ATK:${player.atk} DEF:${player.def}`, 84, 12);

  // Inventory & Gold
  ctx.fillStyle = UI_COLORS.hpLow;
  ctx.fillText(`POT:${player.potions}`, 168, 4);
  ctx.fillStyle = UI_COLORS.gold;
  ctx.fillText(`AU:${player.gold}`, 168, 12);

  // Depth & Sound indicator
  ctx.fillStyle = UI_COLORS.goldBright;
  ctx.fillText(`CRYPT B${floorNumber}/${maxFloors}`, 232, 4);
  ctx.fillStyle = UI_COLORS.muted;
  ctx.fillText(muted ? "SFX:OFF" : "SFX:ON", 232, 12);

  // Bottom combat log strip
  ctx.fillStyle = UI_COLORS.panelBg;
  ctx.fillRect(0, 224, 320, 16);
  ctx.fillStyle = UI_COLORS.panelBorder;
  ctx.fillRect(0, 223, 320, 1);

  ctx.fillStyle = UI_COLORS.parchment;
  ctx.fillText(message, 6, 228);
}

export function drawOverlayScreen(ctx, mode, state) {
  ctx.fillStyle = "rgba(14, 10, 13, 0.86)";
  ctx.fillRect(0, 0, 320, 240);

  // Decorative double parchment frame
  ctx.fillStyle = UI_COLORS.panelBg;
  ctx.fillRect(36, 38, 248, 164);
  ctx.strokeStyle = UI_COLORS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 38, 248, 164);
  ctx.strokeStyle = UI_COLORS.panelBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 42, 240, 156);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  if (mode === "TITLE") {
    ctx.font = "bold 16px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("EMBER CRYPT", 160, 56);

    ctx.font = "8px monospace";
    ctx.fillStyle = UI_COLORS.parchment;
    ctx.fillText("Descend 4 subterranean vaults.", 160, 84);
    ctx.fillText("Slay the Ember Warden on B4.", 160, 96);

    ctx.fillStyle = UI_COLORS.muted;
    ctx.fillText("Bump foes to strike. [H] drinks potion.", 160, 118);
    ctx.fillText("[ENTER] descends golden stairwells.", 160, 130);

    ctx.font = "bold 9px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("PRESS ENTER OR SPACE TO DELVE", 160, 164);
  } else if (mode === "GAMEOVER") {
    ctx.font = "bold 15px monospace";
    ctx.fillStyle = UI_COLORS.hpLow;
    ctx.fillText("FALLEN IN THE DARK", 160, 58);

    ctx.font = "8px monospace";
    ctx.fillStyle = UI_COLORS.parchment;
    ctx.fillText(`Reached Crypt B${state.floorNumber} at Level ${state.player.level}`, 160, 92);
    ctx.fillText(`Gold Plundered: ${state.player.gold} AU`, 160, 108);

    ctx.font = "bold 9px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("PRESS R OR ENTER TO TRY AGAIN", 160, 162);
  } else if (mode === "VICTORY") {
    ctx.font = "bold 14px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("THE EMBER WARDEN FALLS", 160, 58);

    ctx.font = "8px monospace";
    ctx.fillStyle = UI_COLORS.parchment;
    ctx.fillText("You claimed the Cinder Crown!", 160, 88);
    ctx.fillText(`Final Level: ${state.player.level}  |  Gold: ${state.player.gold} AU`, 160, 106);
    ctx.fillText(`Turns Taken: ${state.turns}`, 160, 122);

    ctx.font = "bold 9px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("PRESS R OR ENTER TO PLAY AGAIN", 160, 162);
  }

  ctx.textAlign = "left";
}
