/**
 * 贴图预加载与查询；get 返回 null 时调用方必须走几何兜底绘制。
 */
(function (namespace) {
  'use strict';

  class AssetManager {
    constructor(assetConfig) {
      this.images = new Map();
      this.assetConfig = assetConfig;
      this.preloadImages();
    }

    preloadImages() {
      Object.entries(this.assetConfig.images).forEach(([key, src]) => {
        const image = new Image();
        image.src = src;
        this.images.set(key, image);
      });
    }

    get(key) {
      return this.images.get(key) || null;
    }

    isReady(key) {
      const image = this.images.get(key);
      return Boolean(image && image.complete && image.naturalWidth > 0);
    }

    getSource(key) {
      return this.assetConfig.images[key] || '';
    }
  }

  namespace.AssetManager = AssetManager;
})(window.PlaneWar = window.PlaneWar || {});
