/**
 * 粒子特效容器：只维护运动数据，绘制交给渲染层。
 */
(function (namespace) {
  'use strict';

  const { randomAngle, randomRange } = namespace.mathUtils;

  class ParticleSystem {
    constructor(config) {
      this.config = config;
      this.particles = [];
    }

    explode(x, y, color, count) {
      const particleCount = count || this.config.particleCountDefault;
      for (let i = 0; i < particleCount; i++) {
        const angle = randomAngle();
        const speed = randomRange(this.config.particleSpeedMin, this.config.particleSpeedRange);
        this.particles.push({
          x,
          y,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed,
          life: randomRange(this.config.particleLifeMin, this.config.particleLifeRange),
          elapsed: 0,
          color
        });
      }
    }

    update(deltaTime) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const particle = this.particles[i];
        particle.elapsed += deltaTime;
        if (particle.elapsed >= particle.life) {
          this.particles.splice(i, 1);
          continue;
        }
        particle.x += particle.velocityX * deltaTime;
        particle.y += particle.velocityY * deltaTime;
        particle.velocityX *= this.config.particleFriction;
        particle.velocityY *= this.config.particleFriction;
      }
    }

    clear() {
      this.particles.length = 0;
    }
  }

  namespace.ParticleSystem = ParticleSystem;
})(window.PlaneWar = window.PlaneWar || {});
