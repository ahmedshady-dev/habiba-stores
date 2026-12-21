/* Habiba Stores - shared browser code.
 *
 * One file for the whole storefront: the cart (kept in localStorage), the
 * header behaviour, the mobile menu, the scroll reveals and the toast.
 * No dependencies, no build step. Loaded with `defer` on every page.
 */

(function () {
  'use strict';

  var CART_KEY = 'habiba-cart-v1';
  var money = new Intl.NumberFormat('en-EG', { maximumFractionDigits: 0 });
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ cart

  function readCart() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (error) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (error) {
      /* private mode: the cart still works for this page */
    }
    paintCount();
  }

  function count(items) {
    return (items || readCart()).reduce(function (sum, item) {
      return sum + (Number(item.qty) || 0);
    }, 0);
  }

  function subtotal(items) {
    return (items || readCart()).reduce(function (sum, item) {
      return sum + (Number(item.price) || 0) * (Number(item.qty) || 0);
    }, 0);
  }

  function paintCount(bump) {
    var total = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (node) {
      node.textContent = String(total);
      node.hidden = total === 0;
      if (bump) {
        node.classList.remove('is-bumped');
        void node.offsetWidth;
        node.classList.add('is-bumped');
      }
    });
  }

  function add(item) {
    var items = readCart();
    var key = item.slug + '|' + (item.size || '');
    var found = items.find(function (line) {
      return line.slug + '|' + (line.size || '') === key;
    });
    if (found) {
      found.qty = Math.min(20, (Number(found.qty) || 0) + (Number(item.qty) || 1));
    } else {
      items.push({
        slug: item.slug,
        name: item.name,
        price: Number(item.price) || 0,
        image: item.image || '',
        size: item.size || '',
        qty: Math.max(1, Math.min(20, Number(item.qty) || 1)),
      });
    }
    writeCart(items);
    paintCount(true);
    return items;
  }

  function setQty(slug, size, qty) {
    var items = readCart();
    var line = items.find(function (item) {
      return item.slug === slug && (item.size || '') === (size || '');
    });
    if (!line) return items;
    line.qty = Math.max(0, Math.min(20, Number(qty) || 0));
    var kept = items.filter(function (item) {
      return item.qty > 0;
    });
    writeCart(kept);
    return kept;
  }

  function remove(slug, size) {
    var kept = readCart().filter(function (item) {
      return !(item.slug === slug && (item.size || '') === (size || ''));
    });
    writeCart(kept);
    return kept;
  }

  function clear() {
    writeCart([]);
  }

  // ----------------------------------------------------------------- toast

  var toastTimer;

  function toast(message, linkHref, linkLabel) {
    var node = document.querySelector('[data-toast]');
    if (!node) return;
    node.innerHTML = '';

    var text = document.createElement('span');
    text.textContent = message;
    node.appendChild(text);

    if (linkHref) {
      var link = document.createElement('a');
      link.href = linkHref;
      link.textContent = linkLabel || 'View cart';
      node.appendChild(link);
    }

    node.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      node.classList.remove('is-visible');
    }, 4200);
  }

  // ---------------------------------------------------------------- header

  function setupHeader() {
    var header = document.querySelector('[data-header]');
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function setupMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.querySelector('[data-mobile-menu]');
    var close = document.querySelector('[data-menu-close]');
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('menu-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(!menu.classList.contains('is-open'));
    });
    if (close) close.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  function setupDropdown() {
    document.querySelectorAll('[data-drop]').forEach(function (drop) {
      var button = drop.querySelector('button');
      if (!button) return;

      function setOpen(open) {
        drop.setAttribute('aria-expanded', open ? 'true' : 'false');
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
      }

      drop.addEventListener('mouseenter', function () { setOpen(true); });
      drop.addEventListener('mouseleave', function () { setOpen(false); });
      button.addEventListener('click', function (event) {
        event.preventDefault();
        setOpen(drop.getAttribute('aria-expanded') !== 'true');
      });
      drop.addEventListener('focusout', function (event) {
        if (!drop.contains(event.relatedTarget)) setOpen(false);
      });
    });
  }

  // ---------------------------------------------------------------- reveal

  function setupReveal() {
    var nodes = document.querySelectorAll('[data-reveal]');
    if (!nodes.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      nodes.forEach(function (node) { node.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    nodes.forEach(function (node) { observer.observe(node); });
  }

  // -------------------------------------------------------------- parallax

  function setupParallax() {
    if (reduceMotion) return;
    var media = document.querySelector('.hero-media img');
    if (!media) return;

    var ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var offset = Math.min(window.scrollY, 900) * 0.08;
          media.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0) scale(1.06)';
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  // ------------------------------------------------------------- add to cart

  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-add-to-cart]');
    if (!button) return;
    event.preventDefault();

    var qty = 1;
    if (button.dataset.qtySource) {
      var source = document.querySelector(button.dataset.qtySource);
      if (source) qty = Number(source.value) || 1;
    }

    add({
      slug: button.dataset.slug,
      name: button.dataset.name,
      price: Number(button.dataset.price),
      image: button.dataset.image,
      size: button.dataset.size,
      qty: qty,
    });

    var label = button.querySelector('span') || button;
    var original = label.textContent;
    button.classList.add('is-added');
    label.textContent = 'Added';
    window.setTimeout(function () {
      button.classList.remove('is-added');
      label.textContent = original;
    }, 1600);

    toast((button.dataset.name || 'Added') + ' is in your cart.', '/cart.html', 'View cart');
  });

  // ------------------------------------------------------------------ boot

  function boot() {
    paintCount();
    setupHeader();
    setupMenu();
    setupDropdown();
    setupReveal();
    setupParallax();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.HabibaStore = {
    readCart: readCart,
    writeCart: writeCart,
    add: add,
    setQty: setQty,
    remove: remove,
    clear: clear,
    count: count,
    subtotal: subtotal,
    toast: toast,
    money: function (value) { return 'EGP ' + money.format(Number(value) || 0); },
    paintCount: paintCount,
  };
})();
