/**
 * 输入层：键盘方向、暂停键、鼠标拖拽、触屏拖动；destroy 移除全部监听。
 * 窗口失焦清空按键状态，避免 keyup 丢失后方向键卡住。
 */
(function (namespace) {
  'use strict';

  const GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];

  class InputManager {
    constructor({ canvas, onPauseToggle, onPointerMove, onUserInteraction }) {
      this.canvas = canvas;
      this.onPauseToggle = onPauseToggle;
      this.onPointerMove = onPointerMove;
      this.onUserInteraction = onUserInteraction;
      this.pressedKeys = new Set();
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      this.handleWindowBlur = this.handleWindowBlur.bind(this);
      this.handleMouseMove = this.handleMouseMove.bind(this);
      this.handleTouchMove = this.handleTouchMove.bind(this);
      this.handleInteractionEvent = this.handleInteractionEvent.bind(this);
      this.attach();
    }

    attach() {
      window.addEventListener('keydown', this.handleKeyDown);
      window.addEventListener('keyup', this.handleKeyUp);
      window.addEventListener('blur', this.handleWindowBlur);
      this.canvas.addEventListener('mousemove', this.handleMouseMove);
      this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
      ['mousedown', 'touchstart', 'click'].forEach((eventName) => {
        window.addEventListener(eventName, this.handleInteractionEvent);
      });
    }

    destroy() {
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
      window.removeEventListener('blur', this.handleWindowBlur);
      this.canvas.removeEventListener('mousemove', this.handleMouseMove);
      this.canvas.removeEventListener('touchmove', this.handleTouchMove);
      ['mousedown', 'touchstart', 'click'].forEach((eventName) => {
        window.removeEventListener(eventName, this.handleInteractionEvent);
      });
    }

    handleKeyDown(event) {
      this.pressedKeys.add(event.code);
      this.onUserInteraction();
      if (event.code === namespace.gameConfig.input.pauseKey) {
        this.onPauseToggle();
      }
      if (GAME_KEYS.includes(event.code)) {
        event.preventDefault();
      }
    }

    handleKeyUp(event) {
      this.pressedKeys.delete(event.code);
    }

    handleWindowBlur() {
      this.pressedKeys.clear();
    }

    isPressed(code) {
      return this.pressedKeys.has(code);
    }

    getMoveDirection() {
      let directionX = 0;
      let directionY = 0;
      if (this.isPressed('ArrowLeft') || this.isPressed('KeyA')) {
        directionX -= 1;
      }
      if (this.isPressed('ArrowRight') || this.isPressed('KeyD')) {
        directionX += 1;
      }
      if (this.isPressed('ArrowUp') || this.isPressed('KeyW')) {
        directionY -= 1;
      }
      if (this.isPressed('ArrowDown') || this.isPressed('KeyS')) {
        directionY += 1;
      }
      return namespace.mathUtils.normalizeDiagonal(directionX, directionY);
    }

    handleMouseMove(event) {
      if ((event.buttons & 1) === 0) {
        return;
      }
      this.onPointerMove(event.clientX, event.clientY);
    }

    handleTouchMove(event) {
      event.preventDefault();
      const touch = event.touches[0];
      if (touch) {
        this.onPointerMove(touch.clientX, touch.clientY);
      }
    }

    handleInteractionEvent() {
      this.onUserInteraction();
    }
  }

  namespace.InputManager = InputManager;
})(window.PlaneWar = window.PlaneWar || {});
