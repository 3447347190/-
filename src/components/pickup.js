/**
 * 掉落道具实体：类型决定效果，上下浮动只影响绘制偏移。
 */
(function (namespace) {
  'use strict';

  const { distance, randomBetween } = namespace.mathUtils;

  class Pickup {
    constructor(typeConfig, config, x, y) {
      this.type = typeConfig.key;
      this.iconKey = typeConfig.icon;
      this.x = x;
      this.y = y;
      this.radius = config.radius;
      this.fallSpeed = config.fallSpeed;
      this.wobblePhase = randomBetween(0, Math.PI * 2);
      this.elapsed = 0;
    }

    update(deltaTime) {
      this.elapsed += deltaTime;
      this.y += this.fallSpeed * deltaTime;
    }

    isOffScreen(worldHeight, offScreenMargin) {
      return this.y > worldHeight + offScreenMargin;
    }

    isCollectedBy(player) {
      return distance(this, player) < this.radius + player.radius;
    }

    getWobbleOffset(config) {
      return Math.sin(this.elapsed * config.wobbleSpeed + this.wobblePhase) * config.wobbleAmplitude;
    }
  }

  namespace.Pickup = Pickup;
})(window.PlaneWar = window.PlaneWar || {});
