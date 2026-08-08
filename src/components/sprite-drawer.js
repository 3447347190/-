/**
 * 实体绘制函数集合：贴图未就绪时全部走 Canvas 几何兜底，保证任何环境下可见。
 */
(function (namespace) {
  'use strict';

  function drawImageCentered(ctx, image, centerX, centerY, width, height) {
    ctx.drawImage(image, centerX - width / 2, centerY - height / 2, width, height);
  }

  function drawBackground(ctx, config, assets, worldWidth, worldHeight) {
    if (!assets.isReady('bg')) {
      return;
    }
    const image = assets.get('bg');
    const scale = Math.max(worldWidth / image.naturalWidth, worldHeight / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    ctx.drawImage(image, (worldWidth - width) / 2, (worldHeight - height) / 2, width, height);
  }

  function drawStar(ctx, star, config) {
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = config.stars.color;
    ctx.fillRect(star.x, star.y, star.size, star.size * config.stars.aspectHeight);
  }

  function drawPlayerFlame(ctx, config) {
    const flame = config.player.flame;
    ctx.fillStyle = flame.color;
    ctx.shadowColor = flame.shadowColor;
    ctx.shadowBlur = 12;
    const length = flame.baseLength + Math.random() * flame.randomLength;
    ctx.beginPath();
    ctx.moveTo(-flame.halfWidth, flame.startY);
    ctx.lineTo(0, flame.startY + length);
    ctx.lineTo(flame.halfWidth, flame.startY);
    ctx.closePath();
    ctx.fill();
  }

  function drawPlayerFallback(ctx, config) {
    const fallback = config.player.fallback;
    ctx.shadowColor = fallback.shadowColor;
    ctx.shadowBlur = 14;
    ctx.fillStyle = fallback.bodyColor;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(9, -4);
    ctx.lineTo(16, 10);
    ctx.lineTo(8, 16);
    ctx.lineTo(0, 12);
    ctx.lineTo(-8, 16);
    ctx.lineTo(-16, 10);
    ctx.lineTo(-9, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = fallback.cockpitColor;
    ctx.beginPath();
    ctx.ellipse(0, -6, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer(ctx, config, assets, player, worldTime) {
    const blink = player.invulnerabilityTimer > 0
      && Math.floor(worldTime * config.player.hitBlinkFrequency) % 2 === 0;
    if (blink) {
      return;
    }
    ctx.save();
    ctx.translate(player.x, player.y);
    drawPlayerFlame(ctx, config);
    if (assets.isReady('player')) {
      const image = assets.get('player');
      const width = config.player.drawWidth;
      const height = width * image.naturalHeight / image.naturalWidth;
      drawImageCentered(ctx, image, 0, 0, width, height);
    } else {
      drawPlayerFallback(ctx, config);
    }
    ctx.restore();
  }

  function drawEnemyFallback(ctx, config, enemy) {
    const flash = enemy.hitFlash > 0;
    const color = enemy.kind === 'elite' ? '#c084fc' : (flash ? '#ffffff' : '#ff6b6b');
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(12, -2);
    ctx.lineTo(7, -16);
    ctx.lineTo(0, -10);
    ctx.lineTo(-7, -16);
    ctx.lineTo(-12, -2);
    ctx.closePath();
    ctx.fill();
  }

  function drawHealthBar(ctx, config, enemy) {
    const bar = config.enemy.healthBar;
    const ratio = enemy.health / enemy.maxHealth;
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(-bar.width / 2, -bar.yOffset, bar.width, bar.height);
    ctx.fillStyle = ratio > 0.5 ? '#6ef0a8' : '#ffd54a';
    ctx.fillRect(-bar.width / 2, -bar.yOffset, bar.width * ratio, bar.height);
  }

  function drawEnemy(ctx, config, assets, enemy) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    const spriteKey = enemy.kind === 'elite' ? 'enemyElite' : 'enemyNormal';
    const drawWidth = enemy.kind === 'elite' ? config.enemy.drawWidthElite : config.enemy.drawWidthNormal;
    if (assets.isReady(spriteKey)) {
      const image = assets.get(spriteKey);
      const height = drawWidth * image.naturalHeight / image.naturalWidth;
      ctx.globalAlpha = enemy.hitFlash > 0 ? 0.45 : 1;
      drawImageCentered(ctx, image, 0, 0, drawWidth, height);
      ctx.globalAlpha = 1;
    } else {
      drawEnemyFallback(ctx, config, enemy);
    }
    if (enemy.maxHealth > 1) {
      drawHealthBar(ctx, config, enemy);
    }
    ctx.restore();
  }

  function drawBossFallback(ctx, config, boss) {
    const radius = boss.radius;
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.9, -radius * 0.3);
    ctx.lineTo(radius, radius * 0.8);
    ctx.lineTo(radius * 0.3, radius);
    ctx.lineTo(0, radius * 0.4);
    ctx.lineTo(-radius * 0.3, radius);
    ctx.lineTo(-radius, radius * 0.8);
    ctx.lineTo(-radius * 0.9, -radius * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e97cff';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function drawBoss(ctx, config, assets, boss) {
    ctx.save();
    ctx.translate(boss.x, boss.y);
    const image = assets.isReady('enemyBoss')
      ? assets.get('enemyBoss')
      : (assets.isReady('enemyElite') ? assets.get('enemyElite') : null);
    ctx.globalAlpha = boss.hitFlash > 0 ? 0.5 : 1;
    if (image) {
      const width = boss.radius * config.boss.drawScale;
      const height = width * image.naturalHeight / image.naturalWidth;
      drawImageCentered(ctx, image, 0, 0, width, height);
    } else {
      drawBossFallback(ctx, config, boss);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawProjectileFallback(ctx, projectile) {
    ctx.shadowColor = projectile.color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = projectile.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, projectile.radius * 0.6, projectile.radius * 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayerProjectile(ctx, config, assets, projectile) {
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.rotate(-Math.atan2(projectile.velocityX, projectile.velocityY));
    if (assets.isReady('bulletPlayer')) {
      const image = assets.get('bulletPlayer');
      const sourceWidth = image.naturalWidth;
      const sourceHeight = Math.round(image.naturalHeight * config.weapon.bulletSpriteCropRatio);
      const sourceY = Math.round((image.naturalHeight - sourceHeight) / 2);
      const drawHeight = config.weapon.bulletDrawHeight;
      const drawWidth = drawHeight * sourceWidth / sourceHeight;
      ctx.drawImage(image, 0, sourceY, sourceWidth, sourceHeight, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    } else {
      drawProjectileFallback(ctx, projectile);
    }
    ctx.restore();
  }

  function drawEnemyProjectile(ctx, config, assets, projectile) {
    ctx.save();
    if (assets.isReady('bulletEnemy')) {
      const image = assets.get('bulletEnemy');
      const size = config.projectile.enemyDrawSize;
      drawImageCentered(ctx, image, projectile.x, projectile.y, size, size);
    } else {
      ctx.shadowColor = projectile.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = projectile.color;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function findPickupType(config, type) {
    return config.pickup.types.find((item) => item.key === type) || config.pickup.types[0];
  }

  function drawPickupFallback(ctx, config, pickup) {
    const typeConfig = findPickupType(config, pickup.type);
    ctx.shadowColor = typeConfig.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = typeConfig.color;
    ctx.beginPath();
    ctx.arc(0, 0, config.pickup.fallbackRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#04102f';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typeConfig.fallbackChar, 0, 1);
  }

  function drawPickup(ctx, config, assets, pickup) {
    ctx.save();
    ctx.translate(pickup.x, pickup.y + pickup.getWobbleOffset(config.pickup));
    if (assets.isReady(pickup.iconKey)) {
      const image = assets.get(pickup.iconKey);
      drawImageCentered(ctx, image, 0, 0, config.pickup.drawSize, config.pickup.drawSize);
    } else {
      drawPickupFallback(ctx, config, pickup);
    }
    ctx.restore();
  }

  function drawParticle(ctx, config, assets, particle) {
    const alpha = 1 - particle.elapsed / particle.life;
    ctx.globalAlpha = alpha;
    if (assets.isReady('explosion')) {
      const size = config.effects.explosionDrawSizeBase + alpha * config.effects.explosionDrawSizeGrowth;
      drawImageCentered(ctx, assets.get('explosion'), particle.x, particle.y, size, size);
    } else {
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(
        particle.x,
        particle.y,
        config.effects.fallbackParticleRadiusBase + alpha * config.effects.fallbackParticleRadiusGrowth,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawShieldRing(ctx, config, player, worldTime) {
    const ring = config.shieldRing;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.strokeStyle = ring.color;
    ctx.shadowColor = ring.shadowColor;
    ctx.shadowBlur = 10;
    ctx.lineWidth = ring.lineWidth;
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      player.radius + ring.radiusGap + Math.sin(worldTime * ring.pulseFrequency) * ring.pulseAmplitude,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  namespace.spriteDrawer = {
    drawBackground,
    drawStar,
    drawPlayer,
    drawEnemy,
    drawBoss,
    drawPlayerProjectile,
    drawEnemyProjectile,
    drawPickup,
    drawParticle,
    drawShieldRing
  };
})(window.PlaneWar = window.PlaneWar || {});
