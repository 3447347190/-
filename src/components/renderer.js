/**
 * 渲染层：单 Canvas 顺序绘制，只读世界状态，不触碰任何游戏规则。
 */
(function (namespace) {
  'use strict';

  class Renderer {
    constructor(canvas, config, assets) {
      this.canvas = canvas;
      this.context = canvas.getContext('2d');
      if (!this.context) {
        throw new Error('Canvas 2D context is not available');
      }
      this.config = config;
      this.assets = assets;
      this.worldWidth = config.canvas.width;
      this.worldHeight = config.canvas.height;
    }

    render(frame) {
      const ctx = this.context;
      const config = this.config;
      const drawer = namespace.spriteDrawer;
      ctx.clearRect(0, 0, this.worldWidth, this.worldHeight);
      ctx.save();
      if (frame.shake > 0) {
        const strength = config.effects.shakeStrength * frame.shake;
        ctx.translate((Math.random() - 0.5) * strength, (Math.random() - 0.5) * strength);
      }

      drawer.drawBackground(ctx, config, this.assets, this.worldWidth, this.worldHeight);
      frame.stars.forEach((star) => drawer.drawStar(ctx, star, config));
      ctx.globalAlpha = 1;

      if (frame.drawPlayer) {
        drawer.drawPlayer(ctx, config, this.assets, frame.player, frame.worldTime);
      }
      frame.playerProjectiles.forEach((projectile) => {
        drawer.drawPlayerProjectile(ctx, config, this.assets, projectile);
      });
      frame.enemyProjectiles.forEach((projectile) => {
        drawer.drawEnemyProjectile(ctx, config, this.assets, projectile);
      });
      frame.enemies.forEach((enemy) => drawer.drawEnemy(ctx, config, this.assets, enemy));
      frame.pickups.forEach((pickup) => drawer.drawPickup(ctx, config, this.assets, pickup));
      if (frame.boss) {
        drawer.drawBoss(ctx, config, this.assets, frame.boss);
      }
      if (frame.shieldCharges > 0) {
        drawer.drawShieldRing(ctx, config, frame.player, frame.worldTime);
      }
      frame.particles.forEach((particle) => drawer.drawParticle(ctx, config, this.assets, particle));
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  namespace.Renderer = Renderer;
})(window.PlaneWar = window.PlaneWar || {});
