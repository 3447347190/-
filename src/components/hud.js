/**
 * HUD：DOM 缓存 + 事件时全量刷新，Buffs 每帧轻量刷新。
 */
(function (namespace) {
  'use strict';

  const { domUtils } = namespace;

  class HUD {
    constructor(config, assetConfig) {
      this.config = config;
      this.assetConfig = assetConfig;
      this.scoreText = domUtils.getElement('.hud__score-value');
      this.nextUpgradeText = domUtils.getElement('.hud__next-upgrade');
      this.healthWrap = domUtils.getElement('.hud__hp');
      this.skillsText = domUtils.getElement('.hud__skills');
      this.buffsText = domUtils.getElement('.hud__buffs');
      this.bossBar = domUtils.getElement('.hud__boss');
      this.bossFill = domUtils.getElement('.hud__boss-fill');
      this.upgradeCards = domUtils.getElement('.overlay__cards');
      this.upgradeOverlay = domUtils.getElement('.overlay--upgrade');
      this.gameOverOverlay = domUtils.getElement('.overlay--over');
      this.pauseOverlay = domUtils.getElement('.overlay--pause');
      this.overScore = domUtils.getElement('.overlay__score');
      this.overlays = Array.from(document.querySelectorAll('.overlay'));
    }

    refreshScore(score, nextUpgrade) {
      domUtils.setText(this.scoreText, score);
      domUtils.setText(this.nextUpgradeText, '下次强化：' + nextUpgrade + '分');
    }

    refreshHealth(health, maxHealth) {
      domUtils.clearChildren(this.healthWrap);
      for (let i = 0; i < maxHealth; i++) {
        const cell = domUtils.createElement('div', 'hp-cell' + (i < health ? '' : ' hp-cell--lost'));
        const icon = domUtils.createElement('img', 'hp-cell__icon', {
          src: this.assetConfig.images.heart,
          alt: ''
        });
        cell.appendChild(icon);
        this.healthWrap.appendChild(cell);
      }
    }

    refreshSkills(fireLevel, spreadLevel, attackLevel) {
      domUtils.setInnerHtml(
        this.skillsText,
        '射速 Lv.<strong>' + fireLevel + '</strong>　弹道 Lv.<strong>' + spreadLevel + '</strong>　攻击 Lv.<strong>' + attackLevel + '</strong>'
      );
    }

    refreshBuffs(buffs) {
      const texts = [];
      if (buffs.invincible > 0) texts.push('✨无敌 ' + buffs.invincible.toFixed(1) + 's');
      if (buffs.rapidFire > 0) texts.push('⚡攻速×2 ' + buffs.rapidFire.toFixed(1) + 's');
      if (buffs.slowEnemy > 0) texts.push('🐢敌机减速 ' + buffs.slowEnemy.toFixed(1) + 's');
      if (buffs.shield > 0) texts.push('🛡护盾');
      if (buffs.silence > 0) texts.push('🔕敌机停火 ' + buffs.silence.toFixed(1) + 's');
      domUtils.setText(this.buffsText, texts.join('　'));
    }

    showBossBar() {
      this.bossBar.hidden = false;
    }

    hideBossBar() {
      this.bossBar.hidden = true;
    }

    updateBossBar(ratio) {
      const clampedRatio = namespace.mathUtils.clamp(ratio, 0, 1);
      this.bossFill.style.width = (clampedRatio * 100) + '%';
    }

    hideAllOverlays() {
      this.overlays.forEach((overlay) => overlay.classList.remove('overlay--visible'));
    }

    showUpgradeOverlay() {
      this.upgradeOverlay.classList.add('overlay--visible');
    }

    hideUpgradeOverlay() {
      this.upgradeOverlay.classList.remove('overlay--visible');
    }

    showPauseOverlay() {
      this.pauseOverlay.classList.add('overlay--visible');
    }

    hidePauseOverlay() {
      this.pauseOverlay.classList.remove('overlay--visible');
    }

    showGameOverOverlay() {
      this.gameOverOverlay.classList.add('overlay--visible');
    }

    renderUpgradeCards(weaponLevels, onSelect) {
      domUtils.clearChildren(this.upgradeCards);
      this.config.upgrades.cards.forEach((card) => {
        const levelKey = card.key + 'Level';
        const currentLevel = weaponLevels[levelKey] || 0;
        const button = domUtils.createElement('button', 'upgrade-card', {
          type: 'button',
          ariaLabel: card.name
        });
        domUtils.setInnerHtml(
          button,
          '<div class="upgrade-card__icon"><img src="' + this.assetConfig.images[card.icon] + '" alt=""></div>'
            + '<div class="upgrade-card__name">' + card.name + '</div>'
            + '<div class="upgrade-card__description">' + card.description.replace(/\n/g, '<br>') + '</div>'
            + '<div class="upgrade-card__level">当前 Lv.' + currentLevel + ' → Lv.' + (currentLevel + 1) + '</div>'
        );
        button.addEventListener('click', () => onSelect(card.key));
        this.upgradeCards.appendChild(button);
      });
    }

    showGameOver(score, weaponLevels) {
      domUtils.setInnerHtml(
        this.overScore,
        '本局得分：<strong class="overlay__score-value">' + score + '</strong><br>'
          + '强化等级：射速 Lv.' + weaponLevels.fireLevel
          + ' / 弹道 Lv.' + weaponLevels.spreadLevel
          + ' / 攻击 Lv.' + weaponLevels.attackLevel
      );
      this.showGameOverOverlay();
    }
  }

  namespace.HUD = HUD;
})(window.PlaneWar = window.PlaneWar || {});
