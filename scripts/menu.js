const CART_STORAGE_KEY = 'ovenly-cart';

const filterButtons = document.querySelectorAll('.filter-btn');
const productGrid = document.querySelector('#product-grid');

let currentFilter = 'all';

function parsePrice(priceText) {
  const parsed = Number.parseFloat(String(priceText || '').replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function getCategoryLabel(category) {
  if (category === 'bread') {
    return 'Bread';
  }

  if (category === 'cake') {
    return 'Cake';
  }

  if (category === 'pastry') {
    return 'Pastry';
  }

  return 'Product';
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

function addToCart(product) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      imageUrl: product.imageUrl,
      unitPrice: parsePrice(product.price),
      priceLabel: product.price,
      quantity: 1,
    });
  }

  saveCart(cart);
}

function buildProductCard(product) {
  return `
    <article class="product-card" data-category="${product.category}">
      <img src="${product.imageUrl}" alt="${product.name}" class="product-image" />
      <p class="product-category">${getCategoryLabel(product.category)}</p>
      <h3>${product.name}</h3>
      <p>${product.shortDescription}</p>
      <div class="product-bottom">
        <span>${product.price}</span>
        <button type="button" class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
      </div>
    </article>
  `;
}

function applyFilter() {
  if (!productGrid) {
    return;
  }

  const menuCards = productGrid.querySelectorAll('.product-card');

  menuCards.forEach((card) => {
    const category = card.dataset.category;
    const shouldDisplay = currentFilter === 'all' || currentFilter === category;
    card.classList.toggle('is-hidden', !shouldDisplay);
  });
}

async function renderMenuFromJson() {
  if (!productGrid) {
    return;
  }

  try {
    const response = await fetch('./data/menu.json');

    if (!response.ok) {
      throw new Error('Failed to fetch menu data.');
    }

    const products = await response.json();

    if (!Array.isArray(products) || products.length === 0) {
      productGrid.innerHTML = '<p class="menu-message">No menu items available right now.</p>';
      return;
    }

    productGrid.innerHTML = products.map((product) => buildProductCard(product)).join('');

    productGrid.addEventListener('click', (event) => {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const addButton = target.closest('.add-to-cart-btn');

      if (!addButton) {
        return;
      }

      const product = products.find((item) => item.id === addButton.dataset.id);

      if (!product) {
        return;
      }

      addToCart(product);

      const originalText = addButton.textContent;
      addButton.textContent = 'Added';
      addButton.disabled = true;
      window.setTimeout(() => {
        addButton.textContent = originalText;
        addButton.disabled = false;
      }, 700);
    });

    applyFilter();
  } catch (error) {
    productGrid.innerHTML =
      '<p class="menu-message">Unable to load menu right now. Please try again later.</p>';
  }
}

if (filterButtons.length > 0) {
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter || 'all';

      filterButtons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      applyFilter();
    });
  });
}

renderMenuFromJson();
