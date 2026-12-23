import { UI_COLORS } from "../engine/palette.js";

const INTRO_BEATS = [
  {
    speaker: "CHRONICLE OF ASH",
    lines: [
      "Three winters ago, the Cinder Crown shattered beneath",
      "Ember Crypt. Above ground, the hearth-fires died."
    ]
  },
  {
    speaker: "OATH OF THE DELVER",
    lines: [
      "You carry the last iron lantern into B1-B3 to gather",
      "the Three Relics: Sunstone Seal, Signet, and Chalice."
    ]
  },
  {
    speaker: "THE SANCTUM GOAL",
    lines: [
      "On B4, slay the Ember Warden and press ENTER at the",
      "Sanctum Brazier to rekindle the realm. [SPACE] skips."
    ]
  }
];

export function drawCutscene(ctx, beatIndex, elapsed) {
  ctx.fillStyle = "#0e0a0c";
  ctx.fillRect(0, 0, 320, 240);

  // Subtle parchment border
  ctx.strokeStyle = UI_COLORS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 292, 212);

  const beat = INTRO_BEATS[Math.min(beatIndex, INTRO_BEATS.length - 1)];

  // Vignette scene banner
  ctx.fillStyle = UI_COLORS.panelBg;
  ctx.fillRect(28, 28, 264, 96);
  ctx.strokeStyle = UI_COLORS.panelBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, 264, 96);

  // Simple 16-bit brazier/arch motif inside cutscene
  const pulse = Math.sin(elapsed * 5) > 0 ? 1 : 0;
  ctx.fillStyle = UI_COLORS.gold;
  ctx.fillRect(144, 52, 32, 4);
  ctx.fillRect(148, 56, 4, 42);
  ctx.fillRect(168, 56, 4, 42);
  ctx.fillStyle = beatIndex === 2 ? UI_COLORS.goldBright : UI_COLORS.hpLow;
  ctx.fillRect(156, 40 - pulse * 2, 8, 10 + pulse * 2);

  // Dialogue box
  ctx.fillStyle = UI_COLORS.panelBg;
  ctx.fillRect(28, 138, 264, 72);
  ctx.strokeStyle = UI_COLORS.gold;
  ctx.strokeRect(28, 138, 264, 72);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = "bold 8px monospace";
  ctx.fillStyle = UI_COLORS.goldBright;
  ctx.fillText(beat.speaker, 38, 148);

  ctx.font = "8px monospace";
  ctx.fillStyle = UI_COLORS.parchment;
  beat.lines.forEach((line, i) => {
    ctx.fillText(line, 38, 164 + i * 12);
  });

  ctx.textAlign = "right";
  ctx.fillStyle = UI_COLORS.muted;
  const prompt =
    beatIndex < INTRO_BEATS.length - 1
      ? `BEAT ${beatIndex + 1}/3  [ENTER]`
      : "BEGIN DELVE  [ENTER]";
  ctx.fillText(prompt, 284, 196);
  ctx.textAlign = "left";
}

export function drawHUD(ctx, state) {
  const { player, floorNumber, maxFloors, message, muted, musicEnabled, wardenDefeated, brazierLit } = state;

  // Top stone bar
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
  const barW = 50;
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
  ctx.fillText(`LV.${player.level}`, 78, 4);
  ctx.fillStyle = UI_COLORS.parchment;
  ctx.fillText(`ATK:${player.atk} DEF:${player.def}`, 78, 12);

  // Relics & Potions
  ctx.fillStyle = player.relics.length >= 3 ? UI_COLORS.relicLit : UI_COLORS.parchment;
  ctx.fillText(`RELICS:${player.relics.length}/3`, 156, 4);
  ctx.fillStyle = UI_COLORS.hpLow;
  ctx.fillText(`POT:${player.potions} AU:${player.gold}`, 156, 12);

  // Depth & Quest Objective
  ctx.fillStyle = UI_COLORS.goldBright;
  ctx.fillText(`B${floorNumber}/${maxFloors}`, 238, 4);
  ctx.fillStyle = UI_COLORS.muted;
  const goalTag =
    floorNumber < maxFloors
      ? "FIND SEAL"
      : brazierLit
      ? "LIT!"
      : wardenDefeated
      ? "LIGHT FIRE"
      : "SLAY WARDEN";
  ctx.fillText(goalTag, 238, 12);

  // Audio micro-tag
  ctx.fillStyle = UI_COLORS.muted;
  ctx.fillText(muted ? "MUTE" : musicEnabled ? "BGM" : "SFX", 290, 4);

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

  ctx.fillStyle = UI_COLORS.panelBg;
  ctx.fillRect(34, 38, 252, 164);
  ctx.strokeStyle = UI_COLORS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 38, 252, 164);
  ctx.strokeStyle = UI_COLORS.panelBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 42, 244, 156);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  if (mode === "GAMEOVER") {
    ctx.font = "bold 15px monospace";
    ctx.fillStyle = UI_COLORS.hpLow;
    ctx.fillText("FALLEN IN THE DARK", 160, 58);

    ctx.font = "8px monospace";
    ctx.fillStyle = UI_COLORS.parchment;
    ctx.fillText(`Reached B${state.floorNumber} | Relics: ${state.player.relics.length}/3`, 160, 92);
    ctx.fillText(`Gold Plundered: ${state.player.gold} AU`, 160, 108);

    ctx.font = "bold 9px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("PRESS R OR ENTER TO TRY AGAIN", 160, 162);
  } else if (mode === "VICTORY") {
    ctx.font = "bold 14px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("SANCTUM REKINDLED", 160, 58);

    ctx.font = "8px monospace";
    ctx.fillStyle = UI_COLORS.parchment;
    ctx.fillText("You restored the Cinder Brazier!", 160, 88);
    ctx.fillText(`Relics: ${state.player.relics.length}/3 | Gold: ${state.player.gold} AU`, 160, 106);
    ctx.fillText(`Turns Taken: ${state.turns}`, 160, 122);

    ctx.font = "bold 9px monospace";
    ctx.fillStyle = UI_COLORS.goldBright;
    ctx.fillText("PRESS R OR ENTER TO PLAY AGAIN", 160, 162);
  }

  ctx.textAlign = "left";
}
