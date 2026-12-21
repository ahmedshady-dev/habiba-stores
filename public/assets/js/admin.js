/* Orders page for the store: reads the API, not the static files. */

(function () {
  'use strict';

  var button = document.querySelector('[data-load-orders]');
  var keyInput = document.querySelector('#admin_key');
  var root = document.querySelector('[data-orders-root]');
  var note = document.querySelector('[data-admin-note]');
  if (!button || !root) return;

  function showNote(message) {
    if (!note) return;
    note.hidden = false;
    note.textContent = message;
  }

  function render(orders) {
    if (!orders.length) {
      root.innerHTML = '<div class="empty"><h3>No orders yet.</h3><p class="muted">Place one through the cart to see it here.</p></div>';
      return;
    }

    var rows = orders
      .map(function (order) {
        var items = order.items
          .map(function (item) {
            return item.quantity + ' x ' + item.product_name + (item.size ? ' (' + item.size + ')' : '');
          })
          .join('<br>');
        return (
          '<tr>' +
          '<td class="num">' + order.code + '</td>' +
          '<td>' + order.customer_name + '<br><span class="muted">' + order.phone + '</span></td>' +
          '<td>' + order.city + '<br><span class="muted">' + order.address + '</span></td>' +
          '<td>' + items + '</td>' +
          '<td class="num">' + order.total + '</td>' +
          '<td><span class="status-pill">' + order.status + '</span></td>' +
          '<td class="num">' + String(order.created_at).replace('T', ' ').slice(0, 16) + '</td>' +
          '</tr>'
        );
      })
      .join('');

    root.innerHTML =
      '<table class="orders"><thead><tr>' +
      '<th>Order</th><th>Customer</th><th>Delivery</th><th>Items</th><th>Total</th><th>Status</th><th>Placed</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table>';
  }

  button.addEventListener('click', function () {
    if (note) note.hidden = true;
    button.disabled = true;

    fetch('/api/orders', {
      headers: { 'x-admin-key': (keyInput && keyInput.value) || '', Accept: 'application/json' },
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () { return {}; })
          .then(function (data) {
            if (!response.ok) throw new Error(data.error || 'Could not read the orders.');
            return data;
          });
      })
      .then(function (data) { render(data.orders || []); })
      .catch(function (error) {
        showNote(
          'This page needs the Express server. Start it with "npm start" and open /admin.html from there. (' +
            (error.message || 'no answer') + ')'
        );
      })
      .then(function () { button.disabled = false; });
  });
})();
