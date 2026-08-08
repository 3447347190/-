/**
 * 玩家实体：只负责位置、边界与无敌状态；移动由输入方向或指针坐标驱动。
 */
(function (namespace) {
  'use strict';

  const { clamp } = namespace.mathUtils;

  class Player {
    constructor(config, worldWidth, worldHeight) {
      this.config = config;
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.x = worldWidth / 2;
      this.y = worldHeight - config.spawnOffsetY;
      this.radius = config.radius;
      this.invulnerabilityTimer = 0;
    }

    resetPosition() {
      this.x = this.worldWidth / 2;
      this.y = this.worldHeight - this.config.spawnOffsetY;
      this.invulnerabilityTimer = 0;
    }

    update(deltaTime, direction) {
      this.x += direction.x * this.config.speed * deltaTime;
      this.y += direction.y * this.config.speed * deltaTime;
      this.applyWorldBounds();
      this.invulnerabilityTimer = Math.max(0, this.invulnerabilityTimer - deltaTime);
    }

    moveTo(clientX, clientY, rect) {
      const scaleX = rect.width > 0 ? this.worldWidth / rect.width : 1;
      const scaleY = rect.height > 0 ? this.worldHeight / rect.height : 1;
      this.x = (clientX - rect.left) * scaleX;
      this.y = (clientY - rect.top) * scaleY;
      this.applyWorldBounds();
    }

    applyWorldBounds() {
      this.x = clamp(this.x, this.config.horizontalPadding, this.worldWidth - this.config.horizontalPadding);
      this.y = clamp(this.y, this.config.topBound, this.worldHeight - this.config.bottomPadding);
    }

    grantInvulnerability() {
      this.invulnerabilityTimer = this.config.invulnerabilityDuration;
    }

    isInvulnerable() {
      return this.invulnerabilityTimer > 0;
    }
  }

  namespace.Player = Player;
})(window.PlaneWar = window.PlaneWar || {});
