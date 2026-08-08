/**
 * 数值与几何工具函数；clamp 对非有限数兜底，避免 NaN 污染实体坐标。
 */
(function (namespace) {
  'use strict';

  const TWO_PI = Math.PI * 2;

  function clamp(value, min, max) {
    if (!Number.isFinite(value)) {
      return min;
    }
    return Math.min(max, Math.max(min, value));
  }

  function distance(first, second) {
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  function randomRange(minimum, range) {
    return minimum + Math.random() * range;
  }

  function randomBetween(minimum, maximum) {
    return minimum + Math.random() * (maximum - minimum);
  }

  function randomAngle() {
    return Math.random() * TWO_PI;
  }

  function normalizeDiagonal(directionX, directionY) {
    if (directionX !== 0 && directionY !== 0) {
      return { x: directionX * Math.SQRT1_2, y: directionY * Math.SQRT1_2 };
    }
    return { x: directionX, y: directionY };
  }

  namespace.mathUtils = {
    clamp,
    distance,
    randomRange,
    randomBetween,
    randomAngle,
    normalizeDiagonal
  };
})(window.PlaneWar = window.PlaneWar || {});
