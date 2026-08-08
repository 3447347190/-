/**
 * 世界模拟层：维护全部实体与计时，负责生成、移动、碰撞与事件回调。
 * 游戏规则（计分/生命/升级）通过回调交给 Game，本层不直接操作 DOM。
 */
(function (namespace) {
  'use strict';

  const { distance, randomRange, randomBetween } = namespace.mathUtils;

  class World {
    constructor(config, callbacks) {
      this.config = config;
      this.callbacks = callbacks;
      this.worldWidth = config.canvas.width;
      this.worldHeight = config.canvas.height;
      this.player = new namespace.Player(config.player, this.worldWidth, this.worldHeight);
      this.enemies = [];
      this.playerProjectiles = [];
      this.enemyProjectiles = [];
      this.pickups = [];
      this.particles = new namespace.ParticleSystem(config.effects);
      this.stars = this.createStars();
      this.boss = null;
      this.time = 0;
      this.spawnTimer = 0;
      this.fireTimer = 0;
      this.shake = 0;
      this.weaponLevels = { fireLevel: 0, spreadLevel: 0, attackLevel: 0 };
      this.nextBossTime = config.boss.spawnInterval;
      this.bossHpScale = config.boss.hpScaleStart;
      this.invincibleTimer = 0;
      this.rapidFireTimer = 0;
      this.slowEnemyTimer = 0;
      this.silenceTimer = 0;
      this.shieldCharges = 0;
    }

    setWeaponLevels(weaponLevels) {
      this.weaponLevels = weaponLevels;
    }

    start() {
      this.enemies = [];
      this.playerProjectiles = [];
      this.enemyProjectiles = [];
      this.pickups = [];
      this.particles.clear();
      this.player.resetPosition();
      this.stars = this.createStars();
      this.boss = null;
      this.time = 0;
      this.spawnTimer = this.config.enemy.spawnDelay;
      this.fireTimer = 0;
      this.shake = 0;
      this.nextBossTime = this.config.boss.spawnInterval;
      this.bossHpScale = this.config.boss.hpScaleStart;
      this.invincibleTimer = 0;
      this.rapidFireTimer = 0;
      this.slowEnemyTimer = 0;
      this.silenceTimer = 0;
      this.shieldCharges = 0;
    }

    createStars() {
      const starsConfig = this.config.stars;
      const stars = [];
      for (let i = 0; i < starsConfig.count; i++) {
        stars.push({
          x: Math.random() * this.worldWidth,
          y: Math.random() * this.worldHeight,
          size: randomRange(starsConfig.sizeMin, starsConfig.sizeRange),
          speed: randomRange(starsConfig.speedMin, starsConfig.speedRange),
          alpha: randomRange(starsConfig.alphaMin, starsConfig.alphaRange)
        });
      }
      return stars;
    }

    updateStars(deltaTime) {
      const starsConfig = this.config.stars;
      for (const star of this.stars) {
        star.y += star.speed * deltaTime;
        if (star.y > this.worldHeight + starsConfig.wrapMargin) {
          star.y = -starsConfig.wrapMargin;
          star.x = Math.random() * this.worldWidth;
        }
      }
    }

    update(deltaTime, direction) {
      this.time += deltaTime;
      this.shake = Math.max(0, this.shake - deltaTime * this.config.effects.shakeDecay);
      this.invincibleTimer = Math.max(0, this.invincibleTimer - deltaTime);
      this.rapidFireTimer = Math.max(0, this.rapidFireTimer - deltaTime);
      this.slowEnemyTimer = Math.max(0, this.slowEnemyTimer - deltaTime);
      this.silenceTimer = Math.max(0, this.silenceTimer - deltaTime);

      this.player.update(deltaTime, direction);
      this.updateAutoFire(deltaTime);
      this.updateEnemySpawning(deltaTime);
      this.updateBossSpawning();
      this.updatePickups(deltaTime);
      this.updatePlayerProjectiles(deltaTime);
      this.updateEnemyProjectiles(deltaTime);
      this.updateEnemies(deltaTime);
      this.updateBoss(deltaTime);
      this.particles.update(deltaTime);
      this.updateStars(deltaTime);
    }

    getFireInterval() {
      const weaponConfig = this.config.weapon;
      const baseInterval = Math.max(
        weaponConfig.fireIntervalMin,
        weaponConfig.fireIntervalBase - this.weaponLevels.fireLevel * weaponConfig.fireIntervalPerLevel
      );
      return baseInterval / (this.rapidFireTimer > 0 ? weaponConfig.rapidFireMultiplier : 1);
    }

    updateAutoFire(deltaTime) {
      this.fireTimer -= deltaTime;
      if (this.fireTimer > 0) {
        return;
      }
      const projectiles = namespace.Projectile.createPlayerProjectiles(
        this.config.weapon,
        this.weaponLevels,
        this.player
      );
      this.playerProjectiles.push(...projectiles);
      this.fireTimer = this.getFireInterval();
      this.callbacks.onPlayerFired();
    }

    updateEnemySpawning(deltaTime) {
      const enemyConfig = this.config.enemy;
      const spawnGap = Math.max(
        enemyConfig.spawnGapMin,
        enemyConfig.spawnGapBase - this.time * enemyConfig.spawnGapTimeFactor
      );
      this.spawnTimer -= deltaTime;
      if (this.spawnTimer <= 0) {
        this.enemies.push(new namespace.Enemy(enemyConfig, this.worldWidth, this.time));
        this.spawnTimer = spawnGap * randomRange(enemyConfig.spawnGapRandomMin, enemyConfig.spawnGapRandomRange);
      }
    }

    updateBossSpawning() {
      if (!this.boss && this.time >= this.nextBossTime) {
        this.boss = new namespace.Boss(this.config.boss, this.worldWidth, this.time, this.bossHpScale);
        this.nextBossTime += this.config.boss.spawnInterval;
        this.callbacks.onBossSpawned(this.boss);
      }
    }

    updatePickups(deltaTime) {
      const pickupConfig = this.config.pickup;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pickup = this.pickups[i];
        pickup.update(deltaTime);
        if (pickup.isOffScreen(this.worldHeight, pickupConfig.offScreenMargin)) {
          this.pickups.splice(i, 1);
          continue;
        }
        if (pickup.isCollectedBy(this.player)) {
          this.pickups.splice(i, 1);
          this.applyPickup(pickup);
        }
      }
    }

    spawnPickup(x, y) {
      const pickupConfig = this.config.pickup;
      const typeConfig = pickupConfig.types[Math.floor(Math.random() * pickupConfig.types.length)];
      this.pickups.push(new namespace.Pickup(typeConfig, pickupConfig, x, y));
    }

    applyPickup(pickup) {
      if (pickup.type === 'heart') {
        this.callbacks.onHeartCollected(pickup);
      } else {
        this.applyBuff(pickup.type);
      }
      this.particles.explode(
        pickup.x,
        pickup.y,
        this.config.pickup.collectionColor,
        this.config.pickup.collectionEffectParticles
      );
      this.callbacks.onPickupApplied(pickup);
    }

    applyBuff(type) {
      const typeConfig = this.config.pickup.types.find((item) => item.key === type);
      const duration = typeConfig ? typeConfig.duration : 0;
      switch (type) {
        case 'invincible': this.invincibleTimer = duration; break;
        case 'rapid': this.rapidFireTimer = duration; break;
        case 'slow': this.slowEnemyTimer = duration; break;
        case 'shield': this.shieldCharges = duration; break;
        case 'silence': this.silenceTimer = duration; break;
      }
    }

    updatePlayerProjectiles(deltaTime) {
      const margin = this.config.weapon.bulletOffScreenMargin;
      for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
        const projectile = this.playerProjectiles[i];
        projectile.update(deltaTime);
        if (projectile.y < -margin || projectile.x < -margin || projectile.x > this.worldWidth + margin) {
          this.playerProjectiles.splice(i, 1);
        }
      }
    }

    updateEnemyProjectiles(deltaTime) {
      const projectileConfig = this.config.projectile;
      const limit = projectileConfig.maxEnemyBullets;
      if (this.enemyProjectiles.length > limit) {
        this.enemyProjectiles.splice(0, this.enemyProjectiles.length - limit);
      }
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const projectile = this.enemyProjectiles[i];
        projectile.update(deltaTime);
        if (projectile.isExpired(this.worldWidth, this.worldHeight, projectileConfig)) {
          this.enemyProjectiles.splice(i, 1);
          continue;
        }
        if (!this.isPlayerInvincible()
          && distance(projectile, this.player) < projectile.radius + this.player.radius) {
          this.enemyProjectiles.splice(i, 1);
          this.hurtPlayer(projectile.x, projectile.y);
        }
      }
    }

    createWorldContext() {
      const slowFactor = this.slowEnemyTimer > 0 ? this.config.buffs.slowEnemyFactor : 1;
      return {
        player: this.player,
        slowFactor,
        isSilenced: this.silenceTimer > 0,
        fireMinY: this.config.enemy.fireMinY,
        fireMaxY: this.worldHeight * this.config.enemy.fireMaxYRatio,
        enemyBullets: this.enemyProjectiles,
        enemyBulletLimit: this.config.projectile.maxEnemyBullets,
        projectileConfig: this.config.projectile
      };
    }

    updateEnemies(deltaTime) {
      const worldContext = this.createWorldContext();
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const enemy = this.enemies[i];
        enemy.update(deltaTime, worldContext);
        const projectile = enemy.tryFire(deltaTime, worldContext);
        if (projectile) {
          this.enemyProjectiles.push(projectile);
        }

        if (!this.isPlayerInvincible()
          && distance(enemy, this.player) < enemy.radius + this.player.radius - this.config.enemy.collideGap) {
          this.hurtPlayer(enemy.x, enemy.y);
          this.particles.explode(enemy.x, enemy.y, '#ff8a5c', this.config.enemy.collisionExplosionParticles);
          this.enemies.splice(i, 1);
          continue;
        }

        let killed = false;
        for (let j = this.playerProjectiles.length - 1; j >= 0; j--) {
          const projectile = this.playerProjectiles[j];
          if (distance(projectile, enemy) < projectile.radius + enemy.radius) {
            enemy.takeHit(projectile.damage);
            this.playerProjectiles.splice(j, 1);
            this.particles.explode(projectile.x, projectile.y, '#7de8ff', this.config.effects.hitExplosionParticles);
            if (enemy.isDead()) {
              killed = true;
              break;
            }
          }
        }
        if (killed) {
          this.handleEnemyKilled(enemy, i);
          continue;
        }
        if (enemy.isOffScreen(this.worldHeight)) {
          this.enemies.splice(i, 1);
        }
      }
    }

    handleEnemyKilled(enemy, index) {
      const color = enemy.kind === 'elite' ? '#c084fc' : '#ff9a5c';
      this.particles.explode(enemy.x, enemy.y, color, this.config.enemy.deathExplosionParticles);
      this.enemies.splice(index, 1);
      this.callbacks.onEnemyKilled(enemy);
    }

    updateBoss(deltaTime) {
      if (!this.boss) {
        return;
      }
      const worldContext = this.createWorldContext();
      this.boss.update(deltaTime, worldContext);
      if (!this.isPlayerInvincible()
        && distance(this.boss, this.player) < this.boss.radius + this.player.radius - this.config.boss.collideGap) {
        this.hurtPlayer(this.boss.x, this.boss.y);
      }
      for (let j = this.playerProjectiles.length - 1; j >= 0; j--) {
        const projectile = this.playerProjectiles[j];
        if (distance(projectile, this.boss) < projectile.radius + this.boss.radius) {
          this.boss.takeHit(projectile.damage);
          this.playerProjectiles.splice(j, 1);
          this.particles.explode(projectile.x, projectile.y, '#e879f9', this.config.effects.hitExplosionParticles);
          if (this.boss.isDead()) {
            this.handleBossKilled();
            break;
          }
        }
      }
      if (this.boss) {
        this.callbacks.onBossHealthChanged(this.boss);
      }
    }

    handleBossKilled() {
      const boss = this.boss;
      this.particles.explode(boss.x, boss.y, '#c084fc', this.config.boss.deathExplosionParticles);
      this.boss = null;
      this.bossHpScale *= this.config.boss.hpScaleGrowth;
      this.callbacks.onBossKilled(boss);
    }

    isPlayerInvincible() {
      return this.player.isInvulnerable() || this.invincibleTimer > 0;
    }

    hurtPlayer(x, y) {
      if (this.isPlayerInvincible()) {
        return;
      }
      if (this.shieldCharges > 0) {
        this.shieldCharges -= 1;
        this.shake = 1;
        this.particles.explode(x, y, '#6ef0a8', this.config.effects.shieldBlockExplosionParticles);
        this.callbacks.onShieldBlocked();
        return;
      }
      this.shake = 1;
      this.particles.explode(x, y, '#ffd54a', this.config.effects.hurtExplosionParticles);
      this.callbacks.onPlayerHurt(x, y);
    }

    explodePlayerDeath() {
      this.particles.explode(
        this.player.x,
        this.player.y,
        '#ffd54a',
        this.config.effects.deathExplosionParticles
      );
    }

    getBuffs() {
      return {
        invincible: this.invincibleTimer,
        rapidFire: this.rapidFireTimer,
        slowEnemy: this.slowEnemyTimer,
        shield: this.shieldCharges,
        silence: this.silenceTimer
      };
    }
  }

  namespace.World = World;
})(window.PlaneWar = window.PlaneWar || {});
