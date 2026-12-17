// Builds ONE product card from the <template id="product-card-template"> in index.html.
//
// Why a <template> and not a string of HTML?
// Product titles are typed by sellers. If we pasted them into HTML with innerHTML,
// a title like  <img src=x onerror=...>  would run as code (an XSS attack).
// textContent always treats the value as plain text, so it is safe.

const createProductCard = function (product) {
  // cloneNode(true) copies the template, so every card starts from the same markup
  const card = document.querySelector('#product-card-template').content.cloneNode(true);
  const field = (name) => card.querySelector(`[data-field="${name}"]`);

  field('title').textContent = product.title;
  field('price').textContent = formatPrice(product.price);
  field('link').href = `/pages/product-details.html?id=${product.id}`;

  const inStock = product.stock > 0;
  field('badge-in').hidden = !inStock;
  field('badge-out').hidden = inStock;

  // No image saved: keep the grey placeholder. Otherwise show the picture.
  if (product.image) {
    field('image').src = product.image;
    field('image').alt = product.title;
    field('image').hidden = false;
    field('placeholder').hidden = true;
  }

  return card;
};
