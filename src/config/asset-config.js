/**
 * 贴图与音频资源路径集中登记；渲染层按 key 访问，路径变更只需改这里。
 */
window.PlaneWar = window.PlaneWar || {};

window.PlaneWar.assetConfig = {
  images: {
    bg: 'image/bg_layer.png',
    player: 'image/player.png',
    enemyNormal: 'image/enemy_normal.png',
    enemyElite: 'image/enemy_elite.png',
    bulletPlayer: 'image/bullet_player.png',
    bulletEnemy: 'image/bullet_enemy.png',
    explosion: 'image/explosion.png',
    heart: 'image/heart.png',
    iconAtk: 'image/icon_atk.png',
    iconFire: 'image/icon_fire.png',
    iconSpread: 'image/icon_spread.png',
    enemyBoss: 'image/enemy_boss.png',
    iconShield: 'image/icon_shield.png',
    iconInvincible: 'image/icon_invincible.png',
    iconSlow: 'image/icon_slow.png',
    iconRapid: 'image/icon_rapid.png',
    iconSilence: 'image/icon_silence.png'
  },
  audio: {
    bgm: 'audio/Audio_BGM.mp3',
    attack: 'audio/Audio_attack.mp3',
    explosion: 'audio/Audio_explosion.mp3'
  }
};
