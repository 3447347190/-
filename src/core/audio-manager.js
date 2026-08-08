/**
 * 音频集中管理：BGM 首次交互后启动，音效克隆播放以支持高频连发。
 * 所有播放失败都静默吞掉，音频绝不能影响游戏主循环。
 */
(function (namespace) {
  'use strict';

  class AudioManager {
    constructor(assetConfig, volumeConfig) {
      this.sources = new Map();
      this.assetConfig = assetConfig;
      this.volumes = volumeConfig;
      this.backgroundMusic = null;
      this.backgroundMusicSuspended = false;
      this.audioSupported = typeof Audio !== 'undefined';
      if (this.audioSupported) {
        this.preload();
      }
    }

    preload() {
      Object.entries(this.assetConfig.audio || {}).forEach(([key, src]) => {
        const audio = new Audio(src);
        audio.volume = this.volumes[key] || 0;
        if (key === 'bgm') {
          audio.loop = true;
        }
        this.sources.set(key, audio);
      });
      this.backgroundMusic = this.sources.get('bgm') || null;
    }

    playEffect(key) {
      const source = this.sources.get(key);
      if (!source || key === 'bgm') {
        return;
      }
      try {
        const clone = source.cloneNode();
        clone.volume = source.volume;
        const playPromise = clone.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch (error) {
        // 浏览器可能限制自动播放，忽略即可。
      }
    }

    ensureBackgroundMusic() {
      if (!this.audioSupported || this.backgroundMusicSuspended) {
        return;
      }
      if (!this.backgroundMusic && this.sources.size === 0) {
        this.preload();
      }
      const music = this.backgroundMusic;
      if (music && music.paused) {
        const playPromise = music.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    }

    pauseBackgroundMusic() {
      this.backgroundMusicSuspended = true;
      if (!this.backgroundMusic) {
        return;
      }
      try {
        this.backgroundMusic.pause();
      } catch (error) {
        // 忽略暂停失败。
      }
    }

    resumeBackgroundMusic() {
      this.backgroundMusicSuspended = false;
      this.ensureBackgroundMusic();
    }
  }

  namespace.AudioManager = AudioManager;
})(window.PlaneWar = window.PlaneWar || {});
