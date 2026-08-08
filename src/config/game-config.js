/**
 * 所有可调参数集中管理，游戏逻辑不得出现散落的魔法数字。
 * 参数含义：实体尺寸/速度/概率/阈值等，均以秒、像素、分数为单位。
 */
window.PlaneWar = window.PlaneWar || {};

window.PlaneWar.gameConfig = {
  canvas: {
    width: 450,
    height: 800
  },
  player: {
    radius: 16,
    speed: 320,
    spawnOffsetY: 90,
    horizontalPadding: 20,
    topBound: 88,
    bottomPadding: 30,
    invulnerabilityDuration: 1.2,
    hitBlinkFrequency: 18,
    drawWidth: 38,
    flame: {
      halfWidth: 5,
      startY: 16,
      baseLength: 10,
      randomLength: 8,
      color: '#ffd54a',
      shadowColor: '#ff9a3d'
    },
    fallback: {
      bodyColor: '#7ec8ff',
      shadowColor: '#4a9dff',
      cockpitColor: '#eaf6ff'
    }
  },
  weapon: {
    fireIntervalBase: 0.22,
    fireIntervalPerLevel: 0.03,
    fireIntervalMin: 0.09,
    rapidFireMultiplier: 2,
    bulletSpeed: 540,
    spreadAngleDegrees: 5,
    bulletRadius: 4,
    bulletSpawnOffsetY: 16,
    bulletDamageBase: 1,
    bulletDamagePerLevel: 1,
    bulletOffScreenMargin: 20,
    bulletColor: '#7de8ff',
    bulletDrawHeight: 34,
    bulletSpriteCropRatio: 0.8
  },
  projectile: {
    enemyRadius: 5,
    enemyColor: '#ff6b6b',
    enemyLife: 8,
    maxEnemyBullets: 400,
    offScreenPaddingX: 44,
    offScreenPaddingBottom: 24,
    offScreenPaddingTop: 44,
    enemyDrawSize: 16
  },
  enemy: {
    spawnDelay: 1.2,
    spawnGapBase: 1.1,
    spawnGapMin: 0.35,
    spawnGapTimeFactor: 0.012,
    spawnGapRandomMin: 0.8,
    spawnGapRandomRange: 0.4,
    tierDuration: 30,
    radius: 16,
    spawnY: -30,
    xPadding: 30,
    healthBase: 1,
    healthPerTier: 1,
    healthMax: 4,
    speedBase: 80,
    speedTimeFactor: 1.6,
    speedPerTier: 12,
    speedMax: 200,
    eliteChance: 0.25,
    fireTimerBase: 1,
    fireTimerRandomRange: 1.5,
    fireGapBase: 1.3,
    fireGapMin: 0.5,
    fireGapPerTier: 0.2,
    fireGapRandomMin: 0.7,
    fireGapRandomRange: 0.6,
    bulletSpeedBase: 200,
    bulletSpeedTimeFactor: 2,
    bulletSpeedPerTier: 20,
    bulletSpeedMax: 380,
    bulletSpawnOffsetY: 12,
    fireMinY: 0,
    fireMaxYRatio: 0.75,
    collideGap: 4,
    score: 10,
    hitFlashDuration: 0.1,
    drawWidthNormal: 34,
    drawWidthElite: 46,
    offScreenMargin: 40,
    collisionExplosionParticles: 20,
    deathExplosionParticles: 18,
    healthBar: {
      width: 26,
      height: 4,
      yOffset: 28
    }
  },
  boss: {
    healthBase: 30,
    hpScaleStart: 1,
    hpScaleGrowth: 1.35,
    spawnInterval: 45,
    enterSpeed: 70,
    startY: -90,
    targetY: 120,
    radius: 42,
    fightSwingSpeed: 2,
    fightSwingFrequency: 0.7,
    fightSwingMargin: 90,
    fireTimerStart: 1.5,
    fireGap: 0.9,
    bulletSpeedBase: 150,
    bulletSpeedTimeFactor: 1.2,
    bulletSpeedExtraMax: 150,
    bulletsPerRound: 12,
    bulletSpawnOffsetY: 10,
    collideGap: 8,
    score: 100,
    hitFlashDuration: 0.1,
    deathExplosionParticles: 60,
    drawScale: 2.4
  },
  pickup: {
    radius: 13,
    fallSpeed: 60,
    wobbleSpeed: 4,
    wobbleAmplitude: 3,
    drawSize: 26,
    fallbackRadius: 12,
    offScreenMargin: 20,
    dropChance: 0.06,
    collectionEffectParticles: 12,
    collectionColor: '#6ef0a8',
    types: [
      { key: 'invincible', icon: 'iconInvincible', name: '无敌', color: '#ffd54a', fallbackChar: '无', duration: 4 },
      { key: 'rapid', icon: 'iconRapid', name: '攻速翻倍', color: '#ff9a3d', fallbackChar: '速', duration: 6 },
      { key: 'slow', icon: 'iconSlow', name: '敌机减速', color: '#7ec8ff', fallbackChar: '慢', duration: 6 },
      { key: 'shield', icon: 'iconShield', name: '护盾', color: '#6ef0a8', fallbackChar: '盾', duration: 1 },
      { key: 'heart', icon: 'heart', name: '+1 生命', color: '#ff6b6b', fallbackChar: '♥', duration: 1 },
      { key: 'silence', icon: 'iconSilence', name: '敌机停火', color: '#c084fc', fallbackChar: '停', duration: 5 }
    ]
  },
  effects: {
    shakeStrength: 10,
    shakeDecay: 4,
    particleCountDefault: 14,
    particleSpeedMin: 40,
    particleSpeedRange: 160,
    particleLifeMin: 0.25,
    particleLifeRange: 0.5,
    particleFriction: 0.98,
    explosionDrawSizeBase: 5,
    explosionDrawSizeGrowth: 6,
    fallbackParticleRadiusBase: 2.5,
    fallbackParticleRadiusGrowth: 3,
    hitExplosionParticles: 5,
    hurtExplosionParticles: 16,
    shieldBlockExplosionParticles: 20,
    deathExplosionParticles: 40
  },
  buffs: {
    maxHealth: 5,
    slowEnemyFactor: 0.45
  },
  stars: {
    count: 110,
    speedMin: 20,
    speedRange: 60,
    sizeMin: 0.5,
    sizeRange: 2,
    alphaMin: 0.3,
    alphaRange: 0.6,
    aspectHeight: 2.2,
    wrapMargin: 2,
    color: '#cfe0ff'
  },
  upgrades: {
    initialThreshold: 100,
    thresholdStepBase: 150,
    thresholdStepPerHundred: 50,
    cards: [
      { key: 'fire', icon: 'iconFire', name: '射速增加', description: '开火间隔缩短\n射击更密集' },
      { key: 'spread', icon: 'iconSpread', name: '弹道增加', description: '一次发射多颗子弹\n弹道更宽' },
      { key: 'atk', icon: 'iconAtk', name: '攻击增加', description: '子弹伤害提高\n击破更轻松' }
    ]
  },
  shieldRing: {
    color: 'rgba(110,240,168,0.8)',
    shadowColor: '#6ef0a8',
    lineWidth: 2.5,
    radiusGap: 8,
    pulseFrequency: 6,
    pulseAmplitude: 2
  },
  audio: {
    volumes: {
      bgm: 0.32,
      attack: 0.15,
      explosion: 0.38
    }
  },
  input: {
    pauseKey: 'KeyP'
  },
  stateNames: {
    menu: 'menu',
    playing: 'playing',
    upgrade: 'upgrade',
    over: 'over',
    paused: 'paused'
  }
};
