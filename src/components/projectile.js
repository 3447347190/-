/**
 * 子弹实体与工厂：玩家子弹三路齐射逻辑、敌方子弹瞄准/环形弹幕共用同一结构。
 */
(function (namespace) {
  'use strict';

  class Projectile {
    constructor({ x, y, velocityX, velocityY, radius, damage, color, life, spriteKey, drawSize }) {
      this.x = x;
      this.y = y;
      this.velocityX = velocityX;
      this.velocityY = velocityY;
      this.radius = radius;
      this.damage = damage;
      this.color = color;
      this.life = life;
      this.spriteKey = spriteKey;
      this.drawSize = drawSize;
    }

    update(deltaTime) {
      this.x += this.velocityX * deltaTime;
      this.y += this.velocityY * deltaTime;
      if (this.life !== null) {
        this.life -= deltaTime;
      }
    }

    isExpired(worldWidth, worldHeight, config) {
      const outOfBounds = this.y > worldHeight + config.offScreenPaddingBottom
        || this.y < -config.offScreenPaddingTop
        || this.x < -config.offScreenPaddingX
        || this.x > worldWidth + config.offScreenPaddingX;
      return outOfBounds || (this.life !== null && this.life <= 0);
    }

    static createPlayerProjectiles(weaponConfig, weaponLevels, player) {
      const bulletCount = 1 + weaponLevels.spreadLevel;
      const baseAngle = -Math.PI / 2;
      const spreadAngle = weaponConfig.spreadAngleDegrees * Math.PI / 180;
      const projectiles = [];
      for (let i = 0; i < bulletCount; i++) {
        const offset = bulletCount === 1 ? 0 : (i - (bulletCount - 1) / 2) * spreadAngle;
        const angle = baseAngle + offset;
        projectiles.push(new Projectile({
          x: player.x,
          y: player.y - weaponConfig.bulletSpawnOffsetY,
          velocityX: Math.cos(angle) * weaponConfig.bulletSpeed,
          velocityY: Math.sin(angle) * weaponConfig.bulletSpeed,
          radius: weaponConfig.bulletRadius,
          damage: weaponConfig.bulletDamageBase + weaponLevels.attackLevel * weaponConfig.bulletDamagePerLevel,
          color: weaponConfig.bulletColor,
          life: null,
          spriteKey: 'bulletPlayer',
          drawSize: weaponConfig.bulletDrawHeight
        }));
      }
      return projectiles;
    }

    static createEnemyProjectile(projectileConfig, { x, y, angle, speed }) {
      return new Projectile({
        x,
        y,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        radius: projectileConfig.enemyRadius,
        damage: 0,
        color: projectileConfig.enemyColor,
        life: projectileConfig.enemyLife,
        spriteKey: 'bulletEnemy',
        drawSize: projectileConfig.enemyDrawSize
      });
    }
  }

  namespace.Projectile = Projectile;
})(window.PlaneWar = window.PlaneWar || {});
