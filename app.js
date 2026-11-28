const form = document.querySelector('#search-form');
const input = document.querySelector('#search-input');
const resultsContainer = document.querySelector('#results');
const statusMessage = document.querySelector('#status-message');

async function searchGames(title) {
  statusMessage.textContent = `Searching deals for "${title}"...`;
  resultsContainer.innerHTML = '';

  try {
    const url = `[https://www.cheapshark.com/api/1.0/deals?title=$](https://www.cheapshark.com/api/1.0/deals?title=$){encodeURIComponent(title)}&pageSize=12`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network error');

    const deals = await response.json();
    renderDeals(deals, title);
  } catch (error) {
    statusMessage.textContent = 'Could not load deals right now. Please try again.';
    console.error(error);
  }
}

function renderDeals(deals, title) {
  if (!deals.length) {
    statusMessage.textContent = `No deals found for "${title}".`;
    return;
  }

  statusMessage.textContent = `Showing ${deals.length} deals for "${title}"`;

  deals.forEach((deal) => {
    const card = document.createElement('article');
    card.className = 'game-card';

    card.innerHTML = `
      <img src="${deal.thumb}" alt="${deal.title}" loading="lazy" />
      <div class="game-card-body">
        <h2 class="game-title">${deal.title}</h2>
        <div>
          <span class="game-price">$${deal.salePrice}</span>
          <span class="game-normal">$${deal.normalPrice}</span>
        </div>
      </div>
    `;

    resultsContainer.appendChild(card);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (query) {
    searchGames(query);
  }
});
