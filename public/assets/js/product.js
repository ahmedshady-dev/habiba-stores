/* Product page: the gallery, the size buttons and the quantity stepper.
 * Adding to the cart is handled in store.js. */

(function () {
  'use strict';

  var main = document.querySelector('[data-gallery-main]');
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-thumb]'));

  thumbs.forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      if (!main) return;
      main.src = thumb.src;
      main.alt = thumb.alt;
      thumbs.forEach(function (other) { other.classList.remove('is-active'); });
      thumb.classList.add('is-active');
    });
  });

  var options = Array.prototype.slice.call(document.querySelectorAll('[data-size-option]'));
  var addButton = document.querySelector('[data-add-to-cart]');

  options.forEach(function (option) {
    option.addEventListener('click', function () {
      options.forEach(function (other) { other.classList.remove('is-active'); });
      option.classList.add('is-active');
      if (addButton) addButton.dataset.size = option.dataset.sizeOption;
    });
  });

  var input = document.querySelector('[data-qty]');
  var up = document.querySelector('[data-qty-up]');
  var down = document.querySelector('[data-qty-down]');

  function clamp(value) {
    var max = input ? Number(input.max) || 20 : 20;
    return Math.max(1, Math.min(max, value));
  }

  if (input) {
    input.addEventListener('change', function () {
      input.value = String(clamp(Number(input.value) || 1));
    });
  }
  if (up) {
    up.addEventListener('click', function () {
      if (input) input.value = String(clamp((Number(input.value) || 1) + 1));
    });
  }
  if (down) {
    down.addEventListener('click', function () {
      if (input) input.value = String(clamp((Number(input.value) || 1) - 1));
    });
  }
})();
