/**
 * 游戏主控：状态机、计分/生命/强化规则、帧循环与界面刷新入口。
 */
(function (namespace) {
  'use strict';

  const MAX_FRAME_DELTA = 0.033;
  const DEFAULT_FRAME_DELTA = 0.016;

  class Game {
    constructor({ config, assets, audio, hud, world, renderer, input, canvas }) {
      this.config = config;
      this.assets = assets;
      this.audio = audio;
      this.hud = hud;
      this.world = world;
      this.renderer = renderer;
      this.input = input;
      this.canvas = canvas;
      this.state = config.stateNames.menu;
      this.score = 0;
      this.nextUpgrade = config.upgrades.initialThreshold;
      this.health = config.buffs.maxHealth;
      this.weaponLevels = { fireLevel: 0, spreadLevel: 0, attackLevel: 0 };
      this.lastTimestamp = 0;
      this.animationFrameId = 0;
      this.world.setWeaponLevels(this.weaponLevels);
    }

    run() {
      this.lastTimestamp = 0;
      this.animationFrameId = requestAnimationFrame((timestamp) => this.loop(timestamp));
    }

    destroy() {
      cancelAnimationFrame(this.animationFrameId);
      this.input.destroy();
    }

    start() {
      this.state = this.config.stateNames.playing;
      this.score = 0;
      this.nextUpgrade = this.config.upgrades.initialThreshold;
      this.health = this.config.buffs.maxHealth;
      this.weaponLevels.fireLevel = 0;
      this.weaponLevels.spreadLevel = 0;
      this.weaponLevels.attackLevel = 0;
      this.world.start();
      this.hud.hideAllOverlays();
      this.hud.hideBossBar();
      this.refreshHud();
      this.hud.refreshBuffs(this.world.getBuffs());
    }

    togglePause() {
      if (this.state === this.config.stateNames.playing) {
        this.state = this.config.stateNames.paused;
        this.audio.pauseBackgroundMusic();
        this.hud.showPauseOverlay();
      } else if (this.state === this.config.stateNames.paused) {
        this.state = this.config.stateNames.playing;
        this.lastTimestamp = performance.now();
        this.audio.resumeBackgroundMusic();
        this.hud.hidePauseOverlay();
      }
    }

    showUpgrade() {
      this.state = this.config.stateNames.upgrade;
      this.hud.renderUpgradeCards(this.weaponLevels, (key) => this.applyUpgrade(key));
      this.hud.showUpgradeOverlay();
    }

    applyUpgrade(key) {
      if (key === 'fire') {
        this.weaponLevels.fireLevel += 1;
      } else if (key === 'spread') {
        this.weaponLevels.spreadLevel += 1;
      } else if (key === 'atk') {
        this.weaponLevels.attackLevel += 1;
      }
      this.nextUpgrade += this.config.upgrades.thresholdStepBase
        + Math.floor(this.nextUpgrade / 100) * this.config.upgrades.thresholdStepPerHundred;
      this.hud.hideUpgradeOverlay();
      this.state = this.config.stateNames.playing;
      this.refreshHud();
    }

    handlePlayerHurt() {
      this.health -= 1;
      this.audio.playEffect('explosion');
      this.refreshHud();
      if (this.health <= 0) {
        this.world.explodePlayerDeath();
        this.state = this.config.stateNames.over;
        this.hud.showGameOver(this.score, this.weaponLevels);
      } else {
        this.world.player.grantInvulnerability();
      }
    }

    handleShieldBlocked() {
      this.hud.refreshBuffs(this.world.getBuffs());
    }

    handleEnemyKilled(enemy) {
      this.score += this.config.enemy.score;
      this.audio.playEffect('explosion');
      if (Math.random() < this.config.pickup.dropChance) {
        this.world.spawnPickup(enemy.x, enemy.y);
      }
      this.refreshHud();
      if (this.score >= this.nextUpgrade) {
        this.nextUpgrade = Math.max(this.nextUpgrade, this.score);
        this.showUpgrade();
      }
    }

    handleBossSpawned(boss) {
      this.hud.showBossBar();
      this.hud.updateBossBar(boss.healthRatio());
    }

    handleBossHealthChanged(boss) {
      this.hud.updateBossBar(boss.healthRatio());
    }

    handleBossKilled(boss) {
      this.audio.playEffect('explosion');
      this.score += this.config.boss.score;
      if (Math.random() < this.config.pickup.dropChance) {
        this.world.spawnPickup(boss.x, boss.y);
      }
      this.hud.hideBossBar();
      this.refreshHud();
    }

    handleHeartCollected() {
      this.health = Math.min(this.config.buffs.maxHealth, this.health + 1);
      this.refreshHud();
    }

    handlePickupApplied() {
      this.refreshHud();
    }

    refreshHud() {
      this.hud.refreshScore(this.score, this.nextUpgrade);
      this.hud.refreshHealth(this.health, this.config.buffs.maxHealth);
      this.hud.refreshSkills(
        this.weaponLevels.fireLevel,
        this.weaponLevels.spreadLevel,
        this.weaponLevels.attackLevel
      );
    }

    handlePointerMove(clientX, clientY) {
      if (this.state !== this.config.stateNames.playing) {
        return;
      }
      this.world.player.moveTo(clientX, clientY, this.canvas.getBoundingClientRect());
    }

    loop(timestamp) {
      const deltaTime = Math.max(
        0,
        Math.min(MAX_FRAME_DELTA, (timestamp - this.lastTimestamp) / 1000)
      ) || DEFAULT_FRAME_DELTA;
      this.lastTimestamp = timestamp;
      if (this.state === this.config.stateNames.playing) {
        try {
          this.world.update(deltaTime, this.input.getMoveDirection());
        } catch (error) {
          console.error(error);
        }
        this.hud.refreshBuffs(this.world.getBuffs());
      } else if (this.state === this.config.stateNames.menu || this.state === this.config.stateNames.over) {
        this.world.updateStars(deltaTime);
      }
      this.renderFrame();
      this.animationFrameId = requestAnimationFrame((nextTimestamp) => this.loop(nextTimestamp));
    }

    renderFrame() {
      const frame = {
        shake: this.world.shake,
        stars: this.world.stars,
        player: this.world.player,
        drawPlayer: this.shouldDrawPlayer(),
        playerProjectiles: this.world.playerProjectiles,
        enemyProjectiles: this.world.enemyProjectiles,
        enemies: this.world.enemies,
        pickups: this.world.pickups,
        boss: this.world.boss,
        shieldCharges: this.world.shieldCharges,
        particles: this.world.particles.particles,
        worldTime: this.world.time
      };
      this.renderer.render(frame);
    }

    shouldDrawPlayer() {
      return this.state === this.config.stateNames.playing
        || this.state === this.config.stateNames.upgrade
        || this.state === this.config.stateNames.paused;
    }
  }

  namespace.Game = Game;
})(window.PlaneWar = window.PlaneWar || {});
