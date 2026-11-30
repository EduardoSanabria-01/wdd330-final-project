const form = document.querySelector('#search-form');
const input = document.querySelector('#search-input');
const sortSelect = document.querySelector('#sort-select');
const resultsContainer = document.querySelector('#results');
const statusMessage = document.querySelector('#status-message');
const toggleWishlistBtn = document.querySelector('#toggle-wishlist-btn');
const wishlistCountEl = document.querySelector('#wishlist-count');
const wishlistSection = document.querySelector('#wishlist-section');
const wishlistGrid = document.querySelector('#wishlist-grid');

const WISHLIST_KEY = 'gamedeals_wishlist_v1';

const FALLBACK_DEALS = [
  {
    dealID: 'demo-witcher-3',
    title: 'The Witcher 3: Wild Hunt - Complete Edition',
    salePrice: '9.99',
    normalPrice: '49.99',
    savings: '80.0',
    thumb: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/header.jpg'
  },
  {
    dealID: 'demo-cyberpunk-2077',
    title: 'Cyberpunk 2077',
    salePrice: '23.99',
    normalPrice: '59.99',
    savings: '60.0',
    thumb: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg'
  },
  {
    dealID: 'demo-hades',
    title: 'Hades',
    salePrice: '8.74',
    normalPrice: '24.99',
    savings: '65.0',
    thumb: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1145360/header.jpg'
  },
  {
    dealID: 'demo-stardew',
    title: 'Stardew Valley',
    salePrice: '8.99',
    normalPrice: '14.99',
    savings: '40.0',
    thumb: 'https://cdn.cloudflare.steamstatic.com/steam/apps/413150/header.jpg'
  }
];

let currentDeals = [];
let currentQuery = '';
let wishlist = loadWishlist();

function loadWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWishlist() {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  } catch {
    // Ignore storage quota errors
  }
  updateWishlistUI();
}

function isInWishlist(dealID) {
  return wishlist.some((item) => item.dealID === dealID);
}

function toggleWishlistItem(deal) {
  if (isInWishlist(deal.dealID)) {
    wishlist = wishlist.filter((item) => item.dealID !== deal.dealID);
  } else {
    wishlist.push(deal);
  }
  saveWishlist();
  renderDeals(currentDeals, currentQuery);
}

function updateWishlistUI() {
  wishlistCountEl.textContent = wishlist.length;
  wishlistGrid.innerHTML = '';

  if (!wishlist.length) {
    wishlistGrid.innerHTML = '<p class="status-message">No games saved in your wishlist yet.</p>';
    return;
  }

  wishlist.forEach((deal) => {
    wishlistGrid.appendChild(createDealCard(deal));
  });
}

function sortDeals(deals, criteria) {
  const copy = [...deals];
  if (criteria === 'price-asc') {
    return copy.sort((a, b) => parseFloat(a.salePrice) - parseFloat(b.salePrice));
  }
  if (criteria === 'title-asc') {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  return copy.sort((a, b) => parseFloat(b.savings || 0) - parseFloat(a.savings || 0));
}

function createDealCard(deal) {
  const card = document.createElement('article');
  card.className = 'game-card';

  const savingsPct = Math.round(parseFloat(deal.savings || 0));
  const saved = isInWishlist(deal.dealID);
  const storeUrl = deal.dealID.startsWith('demo-')
    ? 'https://www.cheapshark.com/'
    : `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(deal.dealID)}`;

  card.innerHTML = `
    <img src="${deal.thumb}" alt="${deal.title}" loading="lazy" />
    <div class="game-card-body">
      <h2 class="game-title">${deal.title}</h2>
      <div class="price-row">
        <span class="game-price">$${parseFloat(deal.salePrice).toFixed(2)}</span>
        <span class="game-normal">$${parseFloat(deal.normalPrice).toFixed(2)}</span>
        ${savingsPct > 0 ? `<span class="savings-badge">-${savingsPct}%</span>` : ''}
      </div>
      <div class="card-actions">
        <button type="button" class="wish-btn ${saved ? 'saved' : ''}">
          ${saved ? 'Saved' : '+ Wishlist'}
        </button>
        <a class="deal-link" href="${storeUrl}" target="_blank" rel="noopener noreferrer">
          Deal
        </a>
      </div>
    </div>
  `;

  const wishBtn = card.querySelector('.wish-btn');
  wishBtn.addEventListener('click', () => toggleWishlistItem(deal));

  return card;
}

function renderDeals(deals, title) {
  resultsContainer.innerHTML = '';

  if (!deals || !deals.length) {
    statusMessage.textContent = `No deals found for "${title}".`;
    return;
  }

  const sorted = sortDeals(deals, sortSelect.value);
  statusMessage.textContent = `Showing ${sorted.length} deals for "${title}"`;

  sorted.forEach((deal) => {
    resultsContainer.appendChild(createDealCard(deal));
  });
}

async function searchGames(title) {
  currentQuery = title;
  statusMessage.textContent = `Searching deals for "${title}"...`;
  resultsContainer.innerHTML = '';

  try {
    const url = `https://www.cheapshark.com/api/1.0/deals?title=${encodeURIComponent(title)}&pageSize=12`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network error');

    const deals = await response.json();
    currentDeals = deals;
    renderDeals(currentDeals, title);
  } catch {
    const filtered = FALLBACK_DEALS.filter((d) =>
      d.title.toLowerCase().includes(title.toLowerCase())
    );
    currentDeals = filtered.length ? filtered : FALLBACK_DEALS;
    renderDeals(currentDeals, title);
    statusMessage.textContent = `Showing ${currentDeals.length} deals for "${title}" (offline/fallback mode)`;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (query) {
    searchGames(query);
  }
});

sortSelect.addEventListener('change', () => {
  if (currentDeals.length) {
    renderDeals(currentDeals, currentQuery);
  }
});

toggleWishlistBtn.addEventListener('click', () => {
  wishlistSection.classList.toggle('hidden');
  updateWishlistUI();
});

updateWishlistUI();
