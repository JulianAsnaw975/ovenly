const bestSellerGrid = document.querySelector('#best-seller-grid');

const BEST_SELLER_IDS = ['bread-1', 'cake-1', 'pastry-1'];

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

function buildBestSellerCard(product) {
  return `
    <article class="feature-card">
      <img class="feature-image" src="${product.imageUrl}" alt="${product.name}" />
      <div class="image-chip">${getCategoryLabel(product.category)}</div>
      <h3>${product.name}</h3>
      <p>${product.shortDescription}</p>
      <span>${product.price}</span>
    </article>
  `;
}

async function renderBestSellers() {
  if (!bestSellerGrid) {
    return;
  }

  try {
    const response = await fetch('./data/menu.json');

    if (!response.ok) {
      throw new Error('Failed to load products.');
    }

    const products = await response.json();

    if (!Array.isArray(products) || products.length === 0) {
      bestSellerGrid.innerHTML = '<p class="best-seller-message">Best sellers are unavailable right now.</p>';
      return;
    }

    const productMap = new Map(products.map((item) => [item.id, item]));
    const bestSellers = BEST_SELLER_IDS.map((id) => productMap.get(id)).filter(Boolean);

    if (bestSellers.length === 0) {
      bestSellerGrid.innerHTML = '<p class="best-seller-message">Best sellers are unavailable right now.</p>';
      return;
    }

    bestSellerGrid.innerHTML = bestSellers.map((item) => buildBestSellerCard(item)).join('');
  } catch (error) {
    bestSellerGrid.innerHTML = '<p class="best-seller-message">Unable to load best sellers now.</p>';
  }
}

renderBestSellers();
