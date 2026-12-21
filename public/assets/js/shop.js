/* Shop page: search and sort over the products the build already rendered.
 * The cards are in the HTML, so this only filters and reorders them. */

(function () {
  'use strict';

  var list = document.querySelector('[data-product-list]');
  var search = document.querySelector('[data-search]');
  var sort = document.querySelector('[data-sort]');
  var countNode = document.querySelector('[data-result-count]');
  var empty = document.querySelector('[data-empty]');
  var clearButton = document.querySelector('[data-clear-search]');
  if (!list) return;

  var cards = Array.prototype.slice.call(list.querySelectorAll('.card'));

  function matches(card, query) {
    if (!query) return true;
    var haystack = (card.dataset.name + ' ' + card.dataset.category + ' ' + card.dataset.slug).toLowerCase();
    return query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every(function (word) {
        return haystack.indexOf(word) !== -1;
      });
  }

  function sortCards(nodes, mode) {
    var sorted = nodes.slice();
    if (mode === 'price-asc') {
      sorted.sort(function (a, b) { return Number(a.dataset.price) - Number(b.dataset.price); });
    } else if (mode === 'price-desc') {
      sorted.sort(function (a, b) { return Number(b.dataset.price) - Number(a.dataset.price); });
    } else if (mode === 'name') {
      sorted.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name); });
    } else if (mode === 'newest') {
      sorted.sort(function (a, b) { return Number(b.dataset.order) - Number(a.dataset.order); });
    } else {
      sorted.sort(function (a, b) { return Number(a.dataset.order) - Number(b.dataset.order); });
    }
    return sorted;
  }

  function apply() {
    var query = (search && search.value.trim()) || '';
    var mode = (sort && sort.value) || 'featured';
    var visible = cards.filter(function (card) { return matches(card, query); });

    sortCards(visible, mode).forEach(function (card) {
      card.hidden = false;
      card.classList.add('is-visible');
      list.appendChild(card);
    });
    cards.forEach(function (card) {
      if (visible.indexOf(card) === -1) card.hidden = true;
    });

    if (countNode) {
      countNode.textContent =
        visible.length === cards.length
          ? visible.length + ' pieces'
          : visible.length + ' of ' + cards.length + ' pieces';
    }
    if (empty) empty.hidden = visible.length !== 0;
    if (list) list.hidden = visible.length === 0;
  }

  var timer;
  if (search) {
    search.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(apply, 120);
    });
  }
  if (sort) sort.addEventListener('change', apply);
  if (clearButton) {
    clearButton.addEventListener('click', function () {
      if (search) search.value = '';
      if (sort) sort.value = 'featured';
      apply();
      if (search) search.focus();
    });
  }

  apply();
})();
