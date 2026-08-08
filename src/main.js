/**
 * 入口：装配资源、音频、HUD、渲染、输入与世界，并绑定界面按钮。
 */
(function () {
  'use strict';

  const { gameConfig, assetConfig, domUtils } = window.PlaneWar;
  const canvas = domUtils.getElement('.game-shell__canvas');
  const assets = new window.PlaneWar.AssetManager(assetConfig);
  const audio = new window.PlaneWar.AudioManager(assetConfig, gameConfig.audio.volumes);
  const hud = new window.PlaneWar.HUD(gameConfig, assetConfig);
  const renderer = new window.PlaneWar.Renderer(canvas, gameConfig, assets);

  let game;
  const world = new window.PlaneWar.World(gameConfig, {
    onPlayerFired: () => audio.playEffect('attack'),
    onPlayerHurt: () => game.handlePlayerHurt(),
    onShieldBlocked: () => game.handleShieldBlocked(),
    onEnemyKilled: (enemy) => game.handleEnemyKilled(enemy),
    onBossSpawned: (boss) => game.handleBossSpawned(boss),
    onBossHealthChanged: (boss) => game.handleBossHealthChanged(boss),
    onBossKilled: (boss) => game.handleBossKilled(boss),
    onHeartCollected: () => game.handleHeartCollected(),
    onPickupApplied: () => game.handlePickupApplied()
  });

  const input = new window.PlaneWar.InputManager({
    canvas,
    onPauseToggle: () => game.togglePause(),
    onPointerMove: (clientX, clientY) => game.handlePointerMove(clientX, clientY),
    onUserInteraction: () => audio.ensureBackgroundMusic()
  });

  game = new window.PlaneWar.Game({
    config: gameConfig,
    assets,
    audio,
    hud,
    world,
    renderer,
    input,
    canvas
  });

  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.action === 'start' || button.dataset.action === 'restart') {
        game.start();
      } else if (button.dataset.action === 'pause' || button.dataset.action === 'resume') {
        game.togglePause();
      }
    });
  });

  game.run();
})();
