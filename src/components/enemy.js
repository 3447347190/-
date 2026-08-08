/**
 * 敌机实体：按游戏时间生成难度属性，向玩家瞄准开火。
 */
(function (namespace) {
  'use strict';

  const { randomBetween, randomRange } = namespace.mathUtils;

  class Enemy {
    constructor(config, worldWidth, gameTime) {
      this.config = config;
      const tier = Math.floor(gameTime / config.tierDuration);
      const maxHealth = Math.min(config.healthBase + tier * config.healthPerTier, config.healthMax);

      this.x = randomBetween(config.xPadding, worldWidth - config.xPadding);
      this.y = config.spawnY;
      this.radius = config.radius;
      this.health = maxHealth;
      this.maxHealth = maxHealth;
      this.speed = Math.min(
        config.speedBase + gameTime * config.speedTimeFactor + tier * config.speedPerTier,
        config.speedMax
      );
      this.fireTimer = randomRange(config.fireTimerBase, config.fireTimerRandomRange);
      this.fireGap = Math.max(config.fireGapMin, config.fireGapBase - tier * config.fireGapPerTier);
      this.bulletSpeed = Math.min(
        config.bulletSpeedBase + gameTime * config.bulletSpeedTimeFactor + tier * config.bulletSpeedPerTier,
        config.bulletSpeedMax
      );
      this.kind = Math.random() < config.eliteChance ? 'elite' : 'normal';
      this.hitFlash = 0;
    }

    update(deltaTime, worldContext) {
      this.y += this.speed * worldContext.slowFactor * deltaTime;
      this.hitFlash = Math.max(0, this.hitFlash - deltaTime);
    }

    tryFire(deltaTime, worldContext) {
      if (worldContext.isSilenced) {
        return null;
      }
      this.fireTimer -= deltaTime;
      if (this.fireTimer > 0) {
        return null;
      }
      if (this.y <= worldContext.fireMinY || this.y >= worldContext.fireMaxY) {
        return null;
      }
      this.fireTimer = this.fireGap * randomRange(this.config.fireGapRandomMin, this.config.fireGapRandomRange);
      const angle = Math.atan2(worldContext.player.y - this.y, worldContext.player.x - this.x);
      return namespace.Projectile.createEnemyProjectile(worldContext.projectileConfig, {
        x: this.x,
        y: this.y + this.config.bulletSpawnOffsetY,
        angle,
        speed: this.bulletSpeed
      });
    }

    takeHit(damage) {
      this.health -= damage;
      this.hitFlash = this.config.hitFlashDuration;
    }

    isDead() {
      return this.health <= 0;
    }

    isOffScreen(worldHeight) {
      return this.y > worldHeight + this.config.offScreenMargin;
    }
  }

  namespace.Enemy = Enemy;
})(window.PlaneWar = window.PlaneWar || {});
