/**
 * Boss 实体：进场滑入后左右游走，周期性发射环形弹幕。
 */
(function (namespace) {
  'use strict';

  class Boss {
    constructor(config, worldWidth, gameTime, healthScale) {
      this.config = config;
      this.worldWidth = worldWidth;
      this.x = worldWidth / 2;
      this.y = config.startY;
      this.targetY = config.targetY;
      this.radius = config.radius;
      this.health = Math.round(config.healthBase * healthScale);
      this.maxHealth = this.health;
      this.state = 'enter';
      this.fireTimer = config.fireTimerStart;
      this.fireGap = config.fireGap;
      this.bulletSpeed = config.bulletSpeedBase
        + Math.min(config.bulletSpeedExtraMax, gameTime * config.bulletSpeedTimeFactor);
      this.angleOffset = 0;
      this.hitFlash = 0;
    }

    update(deltaTime, worldContext) {
      if (this.state === 'enter') {
        this.y += this.config.enterSpeed * deltaTime;
        if (this.y >= this.targetY) {
          this.y = this.targetY;
          this.state = 'fight';
        }
        return;
      }

      this.angleOffset += deltaTime * this.config.fightSwingSpeed;
      this.x = this.worldWidth / 2
        + Math.sin(this.angleOffset * this.config.fightSwingFrequency)
          * (this.worldWidth / 2 - this.config.fightSwingMargin);
      this.hitFlash = Math.max(0, this.hitFlash - deltaTime);

      if (!worldContext.isSilenced) {
        this.fireTimer -= deltaTime;
      }
      if (this.fireTimer <= 0) {
        this.fireTimer = this.fireGap;
        this.fireRing(worldContext.enemyBullets, worldContext.enemyBulletLimit, worldContext.projectileConfig);
      }
    }

    fireRing(enemyBullets, bulletLimit, projectileConfig) {
      const { bulletsPerRound, bulletSpawnOffsetY } = this.config;
      for (let i = 0; i < bulletsPerRound && enemyBullets.length < bulletLimit; i++) {
        const angle = this.angleOffset + i * Math.PI * 2 / bulletsPerRound;
        enemyBullets.push(namespace.Projectile.createEnemyProjectile(projectileConfig, {
          x: this.x,
          y: this.y + bulletSpawnOffsetY,
          angle,
          speed: this.bulletSpeed
        }));
      }
    }

    takeHit(damage) {
      this.health -= damage;
      this.hitFlash = this.config.hitFlashDuration;
    }

    isDead() {
      return this.health <= 0;
    }

    healthRatio() {
      return Math.max(0, this.health / this.maxHealth);
    }
  }

  namespace.Boss = Boss;
})(window.PlaneWar = window.PlaneWar || {});
