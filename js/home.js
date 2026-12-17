// Home page: loads the approved products and handles search, category and sort.

const searchInput = document.querySelector('#search');
const sortSelect = document.querySelector('#sort');
const chipButtons = document.querySelectorAll('.cat-chip');
const grid = document.querySelector('#product-grid');
const loadingText = document.querySelector('#loading');
const emptyState = document.querySelector('#empty-state');
const resetButton = document.querySelector('#reset-filters');
const errorBox = document.querySelector('#error');

// What the visitor has chosen so far
const filters = { search: '', category: '', sort: 'featured' };

// Turns the filters into the query string json-server understands.
// Example: ?isApproved=true&q=thermo&category=monitoring&_sort=price&_order=asc
// Guests and users must only ever see approved products, so isApproved is always there.
const buildProductsQuery = function ({ search, category, sort }) {
  const params = new URLSearchParams({ isApproved: 'true' });

  if (search) params.set('q', search);
  if (category) params.set('category', category);
  if (sort === 'asc' || sort === 'desc') {
    params.set('_sort', 'price');
    params.set('_order', sort);
  }

  return '?' + params.toString();
};

// Each request gets a number. If a newer request starts while an older one is
// still on its way, the older answer is ignored (it would show stale results).
let latestRequest = 0;

const loadProducts = async function () {
  const requestId = ++latestRequest;

  errorBox.textContent = '';
  loadingText.hidden = false;
  grid.hidden = true;
  emptyState.hidden = true;

  try {
    const products = await get('/products' + buildProductsQuery(filters));
    if (requestId !== latestRequest) return;

    grid.replaceChildren(...products.map(createProductCard));
    grid.hidden = products.length === 0;
    emptyState.hidden = products.length > 0;
  } catch (error) {
    if (requestId !== latestRequest) return;
    errorBox.textContent = 'Could not load products: ' + error.message;
  } finally {
    if (requestId === latestRequest) loadingText.hidden = true;
  }
};

// Marks the chosen category button (the CSS in index.html styles aria-pressed="true")
const markActiveChip = function () {
  chipButtons.forEach((chip) => {
    chip.setAttribute('aria-pressed', chip.dataset.category === filters.category);
  });
};

searchInput.addEventListener(
  'input',
  debounce(() => {
    filters.search = searchInput.value.trim();
    loadProducts();
  }, 300)
);

sortSelect.addEventListener('change', () => {
  filters.sort = sortSelect.value;
  loadProducts();
});

chipButtons.forEach((chip) => {
  chip.addEventListener('click', () => {
    filters.category = chip.dataset.category;
    markActiveChip();
    loadProducts();
  });
});

resetButton.addEventListener('click', () => {
  filters.search = '';
  filters.category = '';
  filters.sort = 'featured';
  searchInput.value = '';
  sortSelect.value = 'featured';
  markActiveChip();
  loadProducts();
});

loadProducts();
