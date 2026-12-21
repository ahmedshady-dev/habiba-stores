/* Cart page: render the cart, keep the totals honest, and place the order.
 *
 * Totals are shown from the same rules the API applies, but the API prices the
 * order again from the database when it is placed - the browser never decides
 * what a piece costs.
 */

(function () {
  'use strict';

  var Store = window.HabibaStore;
  var root = document.querySelector('[data-cart-root]');
  if (!Store || !root) return;

  var empty = root.querySelector('[data-cart-empty]');
  var body = root.querySelector('[data-cart-body]');
  var list = root.querySelector('[data-cart-list]');
  var confirm = root.querySelector('[data-order-confirm]');
  var form = root.querySelector('[data-checkout]');
  var demoNote = root.querySelector('[data-demo-note]');

  var settings = { shipping: 75, freeShippingOver: 2500 };
  var catalog = new Map();
  var apiReady = null;

  var subtotalNode = root.querySelector('[data-summary-subtotal]');
  var shippingNode = root.querySelector('[data-summary-shipping]');
  var totalNode = root.querySelector('[data-summary-total]');
  var shippingNote = root.querySelector('[data-shipping-note]');

  // The catalogue URL carries the build version, so a rename or a price change
  // reaches carts in browsers that already cached the older catalogue file.
  var assetVersion = (function () {
    var script = document.querySelector('script[src*="?v="]');
    var match = script && /[?&]v=([^&]+)/.exec(script.src);
    return match ? match[1] : 'live';
  })();

  fetch('/data/catalog.json?v=' + assetVersion)
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (data) {
      if (data && data.store) {
        settings.shipping = data.store.shipping;
        settings.freeShippingOver = data.store.freeShippingOver;
      }
      if (data && data.products) {
        data.products.forEach(function (product) { catalog.set(product.slug, product); });
      }
    })
    .catch(function () { /* keep the defaults */ })
    .then(render);

  function checkApi() {
    if (apiReady) return apiReady;
    apiReady = fetch('/api/health', { headers: { Accept: 'application/json' } })
      .then(function (response) {
        return response.ok && (response.headers.get('content-type') || '').indexOf('json') !== -1;
      })
      .catch(function () { return false; });
    return apiReady;
  }

  function lineMarkup(item) {
    // The catalogue is the authority for the name, the price and the photo, so a
    // cart saved before a rename or a price change still shows the current piece.
    var product = catalog.get(item.slug);
    var name = product ? product.name : item.name;
    var price = product ? product.price : item.price;
    var image = product ? '/assets/img/products/' + product.slug + '.webp' : item.image || '/assets/img/hero-home.webp';

    return (
      '<article class="cart-line" data-slug="' + item.slug + '" data-size="' + (item.size || '') + '">' +
        '<img src="' + image + '" alt="" width="96" height="120" loading="lazy">' +
        '<div>' +
          '<h3 dir="auto">' + name + '</h3>' +
          '<p class="cart-meta">' + (item.size ? 'Size: ' + item.size + ' &middot; ' : '') + Store.money(price) + ' each</p>' +
        '</div>' +
        '<div class="cart-line__right">' +
          '<div class="qty">' +
            '<button type="button" data-line-down aria-label="One less">&minus;</button>' +
            '<input type="number" value="' + item.qty + '" min="1" max="20" data-line-qty aria-label="Quantity">' +
            '<button type="button" data-line-up aria-label="One more">+</button>' +
          '</div>' +
          '<span class="cart-line__price">' + Store.money(price * item.qty) + '</span>' +
          '<button class="cart-remove" type="button" data-line-remove>Remove</button>' +
        '</div>' +
      '</article>'
    );
  }

  function render() {
    var items = Store.readCart();
    var hasItems = items.length > 0;

    if (empty) empty.hidden = hasItems;
    if (body) body.hidden = !hasItems;
    if (confirm) confirm.hidden = true;

    if (!hasItems) {
      if (list) list.innerHTML = '';
      return;
    }

    if (list) list.innerHTML = items.map(lineMarkup).join('');

    var sub = Store.subtotal(items);
    var shipping = sub >= settings.freeShippingOver ? 0 : settings.shipping;
    if (subtotalNode) subtotalNode.textContent = Store.money(sub);
    if (shippingNode) shippingNode.textContent = shipping === 0 ? 'Free' : Store.money(shipping);
    if (totalNode) totalNode.textContent = Store.money(sub + shipping);
    if (shippingNote) {
      shippingNote.textContent =
        shipping === 0
          ? 'Delivery is free on this order.'
          : 'Add ' + Store.money(settings.freeShippingOver - sub) + ' for free delivery.';
    }

    checkApi().then(function (ready) {
      if (!ready && demoNote) {
        demoNote.hidden = false;
        demoNote.textContent =
          'This is the static preview of the store: the order will be saved in this browser only. ' +
          'Run the site with "npm start" to place it in the database through the API.';
      }
    });
  }

  list &&
    list.addEventListener('click', function (event) {
      var line = event.target.closest('.cart-line');
      if (!line) return;
      var slug = line.dataset.slug;
      var size = line.dataset.size;
      var input = line.querySelector('[data-line-qty]');
      var current = input ? Number(input.value) || 1 : 1;

      if (event.target.closest('[data-line-up]')) {
        Store.setQty(slug, size, current + 1);
        render();
      } else if (event.target.closest('[data-line-down]')) {
        Store.setQty(slug, size, current - 1);
        render();
      } else if (event.target.closest('[data-line-remove]')) {
        Store.remove(slug, size);
        Store.toast('Removed from your cart.');
        render();
      }
    });

  list &&
    list.addEventListener('change', function (event) {
      var input = event.target.closest('[data-line-qty]');
      if (!input) return;
      var line = input.closest('.cart-line');
      Store.setQty(line.dataset.slug, line.dataset.size, Number(input.value) || 1);
      render();
    });

  function localCode() {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = '';
    for (var i = 0; i < 6; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    return 'HS-' + code;
  }

  function showConfirmation(code, message) {
    if (body) body.hidden = true;
    if (empty) empty.hidden = true;
    if (confirm) {
      confirm.hidden = false;
      var codeNode = confirm.querySelector('[data-order-code]');
      var messageNode = confirm.querySelector('[data-order-message]');
      if (codeNode) codeNode.textContent = code;
      if (messageNode) messageNode.textContent = message;
      confirm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function payloadFromForm() {
    var data = new FormData(form);
    return {
      customer_name: String(data.get('customer_name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      city: String(data.get('city') || '').trim(),
      address: String(data.get('address') || '').trim(),
      email: String(data.get('email') || '').trim(),
      notes: String(data.get('notes') || '').trim(),
      items: Store.readCart().map(function (item) {
        return { slug: item.slug, size: item.size, qty: item.qty };
      }),
    };
  }

  function validate(payload) {
    if (payload.customer_name.length < 2) return ['customer_name', 'Please write your full name.'];
    if (!/^[0-9+\s()-]{7,20}$/.test(payload.phone)) return ['phone', 'Please write a phone number we can call.'];
    if (payload.city.length < 2) return ['city', 'Please write your city.'];
    if (payload.address.length < 5) return ['address', 'Please write a street and a building.'];
    return null;
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = payloadFromForm();
      var problem = validate(payload);

      if (problem) {
        var field = form.querySelector('[name="' + problem[0] + '"]');
        if (field) field.focus();
        Store.toast(problem[1]);
        return;
      }

      var button = form.querySelector('[data-checkout-submit]');
      var label = button && button.querySelector('span');
      if (button) button.disabled = true;
      if (label) label.textContent = 'Placing the order...';

      var finish = function () {
        if (button) button.disabled = false;
        if (label) label.textContent = 'Place the order';
      };

      checkApi().then(function (ready) {
        if (!ready) {
          Store.clear();
          showConfirmation(
            localCode(),
            'Saved in this browser only: the static preview has no server behind it, so no order was sent. ' +
              'Run "npm start" to place orders in the database.'
          );
          finish();
          return;
        }

        return fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (response) {
          return response
            .json()
            .catch(function () { return {}; })
            .then(function (data) {
              if (!response.ok) throw new Error(data.error || 'The order could not be placed.');
              return data;
            });
        })
        .then(function (data) {
          Store.clear();
          showConfirmation(
            data.code,
            'We have your details and will call to confirm before anything is sent. Delivery is ' +
              (data.shipping === 0 ? 'free on this order.' : Store.money(data.shipping) + '.')
          );
        })
        .catch(function (error) {
          Store.toast(error.message || 'The order could not be placed.');
        })
        .then(finish);
      });
    });
  }

  render();
})();
