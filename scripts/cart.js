const CART_STORAGE_KEY = 'ovenly-cart';

const cartItemsRoot = document.querySelector('#cart-items');
const subtotalNode = document.querySelector('#cart-subtotal');
const totalNode = document.querySelector('#cart-total');
const checkoutButton = document.querySelector('#checkout-btn');
const clearCartButton = document.querySelector('#clear-cart-btn');
const checkoutNote = document.querySelector('#checkout-note');

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event('cart-updated'));
}

function getCartTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  return { subtotal, total: subtotal };
}

function buildCartItem(item) {
  const itemTotal = item.unitPrice * item.quantity;

  return `
    <article class="cart-item" data-id="${item.id}">
      <img src="${item.imageUrl}" alt="${item.name}" />
      <div>
        <h3>${item.name}</h3>
        <p class="item-meta">${item.category}</p>
        <p class="item-pricing">Price per item: ${formatCurrency(item.unitPrice)}</p>
        <div class="item-pricing">
          <div class="qty-controls" role="group" aria-label="Update quantity">
            <button type="button" data-action="decrease" aria-label="Decrease quantity">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-action="increase" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
      <div class="item-actions">
        <span class="line-total">${formatCurrency(itemTotal)}</span>
        <button type="button" class="remove-btn" data-action="remove">Remove Item</button>
      </div>
    </article>
  `;
}

function renderCart() {
  if (!cartItemsRoot || !subtotalNode || !totalNode || !checkoutButton) {
    return;
  }

  const cart = getCart();

  if (cart.length === 0) {
    cartItemsRoot.innerHTML =
      '<p class="cart-empty">Your cart is empty. Add items from the menu page.</p>';
    subtotalNode.textContent = '$0.00';
    totalNode.textContent = '$0.00';
    checkoutButton.disabled = true;

    if (clearCartButton) {
      clearCartButton.hidden = true;
    }

    return;
  }

  cartItemsRoot.innerHTML = cart.map((item) => buildCartItem(item)).join('');

  const totals = getCartTotals(cart);
  subtotalNode.textContent = formatCurrency(totals.subtotal);
  totalNode.textContent = formatCurrency(totals.total);
  checkoutButton.disabled = false;

  if (clearCartButton) {
    clearCartButton.hidden = false;
  }
}

if (cartItemsRoot) {
  cartItemsRoot.addEventListener('click', (event) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const actionButton = target.closest('button[data-action]');

    if (!actionButton) {
      return;
    }

    const cartItem = actionButton.closest('.cart-item');

    if (!cartItem) {
      return;
    }

    const itemId = cartItem.dataset.id;
    const action = actionButton.dataset.action;
    const cart = getCart();
    const targetItem = cart.find((item) => item.id === itemId);

    if (!targetItem) {
      return;
    }

    if (action === 'increase') {
      targetItem.quantity += 1;
    }

    if (action === 'decrease') {
      targetItem.quantity -= 1;
    }

    const nextCart = action === 'remove' || targetItem.quantity < 1
      ? cart.filter((item) => item.id !== itemId)
      : cart;

    saveCart(nextCart);
    renderCart();
  });
}

if (checkoutButton && checkoutNote) {
  checkoutButton.addEventListener('click', () => {
    const cart = getCart();

    if (cart.length === 0) {
      checkoutNote.textContent = 'Your cart is empty.';
      return;
    }

    checkoutNote.textContent = 'Checkout is demo-only for this static project.';
  });
}

if (clearCartButton && checkoutNote) {
  clearCartButton.addEventListener('click', () => {
    saveCart([]);
    checkoutNote.textContent = 'Your cart has been cleared.';
    renderCart();
  });
}

renderCart();
