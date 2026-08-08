/**
 * DOM 访问统一入口：元素缺失时尽早抛出可读错误，避免空引用连锁报错。
 */
(function (namespace) {
  'use strict';

  function getElement(selector) {
    const element = document.querySelector(selector);
    if (!element) {
      throw new Error('Missing required DOM element: ' + selector);
    }
    return element;
  }

  function setText(element, text) {
    element.textContent = String(text);
  }

  function setInnerHtml(element, html) {
    element.innerHTML = html;
  }

  function createElement(tagName, className, attributes) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    Object.entries(attributes || {}).forEach(([key, value]) => {
      if (key === 'text') {
        element.textContent = value;
      } else if (key === 'ariaLabel') {
        element.setAttribute('aria-label', value);
      } else {
        element.setAttribute(key, value);
      }
    });
    return element;
  }

  function clearChildren(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }

  namespace.domUtils = {
    getElement,
    setText,
    setInnerHtml,
    createElement,
    clearChildren
  };
})(window.PlaneWar = window.PlaneWar || {});
