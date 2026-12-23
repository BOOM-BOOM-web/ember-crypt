export class Camera {
  constructor(viewWidth, viewHeight, tileSize = 16) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.tileSize = tileSize;
    this.x = 0;
    this.y = 0;
    this.shakeTimer = 0;
    this.shakeMagnitude = 0;
  }

  snapTo(targetGridX, targetGridY, mapWidth, mapHeight) {
    const worldPxW = mapWidth * this.tileSize;
    const worldPxH = mapHeight * this.tileSize;
    const centerPxX = (targetGridX + 0.5) * this.tileSize;
    const centerPxY = (targetGridY + 0.5) * this.tileSize;

    const maxX = Math.max(0, worldPxW - this.viewWidth);
    const maxY = Math.max(0, worldPxH - this.viewHeight);

    this.x = Math.round(Math.min(maxX, Math.max(0, centerPxX - this.viewWidth / 2)));
    this.y = Math.round(Math.min(maxY, Math.max(0, centerPxY - this.viewHeight / 2)));
  }

  triggerShake(magnitude = 2, duration = 0.14) {
    this.shakeMagnitude = magnitude;
    this.shakeTimer = duration;
  }

  update(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
  }

  getRenderOffset() {
    if (this.shakeTimer <= 0) {
      return { ox: -this.x, oy: -this.y };
    }
    const sx = Math.round((Math.random() * 2 - 1) * this.shakeMagnitude);
    const sy = Math.round((Math.random() * 2 - 1) * this.shakeMagnitude);
    return { ox: -this.x + sx, oy: -this.y + sy };
  }
}
