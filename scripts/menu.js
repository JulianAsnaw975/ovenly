const filterButtons = document.querySelectorAll('.filter-btn');
const productGrid = document.querySelector('#product-grid');
const modalRoot = document.querySelector('#product-modal');
const modalTitle = document.querySelector('#modal-title');
const modalPrice = document.querySelector('#modal-price');
const modalDescription = document.querySelector('#modal-description');
const closeModalButton = document.querySelector('.close-modal');

let currentFilter = 'all';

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

function buildProductCard(product) {
  return `
    <article
      class="product-card"
      data-id="${product.id}"
      data-category="${product.category}"
      data-name="${product.name}"
      data-price="${product.price}"
      data-description="${product.description}"
    >
      <div class="product-media ${product.category}">${getCategoryLabel(product.category)}</div>
      <h3>${product.name}</h3>
      <p>${product.shortDescription}</p>
      <div class="product-bottom">
        <span>${product.price}</span><button type="button">View Detail</button>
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
    applyFilter();
  } catch (error) {
    productGrid.innerHTML = '<p class="menu-message">Unable to load menu right now. Please try again later.</p>';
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

if (productGrid) {
  productGrid.addEventListener('click', (event) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const detailButton = target.closest('button');

    if (!detailButton) {
      return;
    }

    const card = detailButton.closest('.product-card');

    if (!card || !modalRoot || !modalTitle || !modalPrice || !modalDescription) {
      return;
    }

    modalTitle.textContent = card.dataset.name || 'Menu Item';
    modalPrice.textContent = card.dataset.price || '';
    modalDescription.textContent =
      card.dataset.description || 'No description available.';
    modalRoot.classList.add('open');
    modalRoot.setAttribute('aria-hidden', 'false');
  });
}

if (modalRoot && closeModalButton) {
  closeModalButton.addEventListener('click', () => {
    modalRoot.classList.remove('open');
    modalRoot.setAttribute('aria-hidden', 'true');
  });

  modalRoot.addEventListener('click', (event) => {
    if (event.target === modalRoot) {
      modalRoot.classList.remove('open');
      modalRoot.setAttribute('aria-hidden', 'true');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      modalRoot.classList.remove('open');
      modalRoot.setAttribute('aria-hidden', 'true');
    }
  });
}

renderMenuFromJson();
