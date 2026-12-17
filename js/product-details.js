// Product details page: shows one product and handles the purchase flow.

const loadingText = document.querySelector('#loading');
const errorBox = document.querySelector('#error');
const notFoundSection = document.querySelector('#not-found');
const productSection = document.querySelector('#product-section');

const productImage = document.querySelector('#product-image');
const productPlaceholder = document.querySelector('#product-placeholder');
const productCategory = document.querySelector('#product-category');
const badgeIn = document.querySelector('#badge-in');
const badgeOut = document.querySelector('#badge-out');
const stockText = document.querySelector('#stock-text');
const productTitle = document.querySelector('#product-title');
const productPrice = document.querySelector('#product-price');
const productDescription = document.querySelector('#product-description');

const quantityInput = document.querySelector('#quantity');
const buyBtn = document.querySelector('#buy-btn');
const buyNote = document.querySelector('#buy-note');
const buyError = document.querySelector('#buy-error');
const buySuccessBox = document.querySelector('#buy-success-box');
const buySuccessText = document.querySelector('#buy-success-text');

const paymentModal = document.querySelector('#payment-modal');
const modalProduct = document.querySelector('#modal-product');
const modalQuantity = document.querySelector('#modal-quantity');
const modalTotal = document.querySelector('#modal-total');
const cancelPaymentBtn = document.querySelector('#cancel-payment');
const confirmPaymentBtn = document.querySelector('#confirm-payment');

let currentProduct = null;

// Turns "first-aid" into "First aid"
const formatCategory = function (category) {
  if (!category) return 'General';
  const text = category.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Updates stock badges, quantity limit, and buy button state
const updateBuyControls = function () {
  const user = getUser();
  const inStock = currentProduct.stock > 0;

  badgeIn.hidden = !inStock;
  badgeOut.hidden = inStock;
  stockText.textContent = `In stock (${currentProduct.stock} available)`;

  quantityInput.max = inStock ? currentProduct.stock : 1;
  if (Number(quantityInput.value) > currentProduct.stock) {
    quantityInput.value = Math.max(1, currentProduct.stock);
  }

  buyNote.hidden = true;
  buyBtn.disabled = false;
  quantityInput.disabled = false;

  if (!inStock) {
    buyBtn.disabled = true;
    quantityInput.disabled = true;
    buyNote.textContent = 'This product is currently out of stock.';
    buyNote.hidden = false;
    return;
  }

  if (!isLoggedIn() || !user) {
    buyBtn.textContent = 'Log in to buy';
    return;
  }

  if (user.id === currentProduct.sellerId) {
    buyBtn.disabled = true;
    quantityInput.disabled = true;
    buyNote.textContent = 'You cannot buy your own product.';
    buyNote.hidden = false;
    return;
  }

  buyBtn.textContent = 'Buy now';
};

const renderProduct = function (product) {
  currentProduct = product;
  document.title = `${product.title} — MediCare`;

  if (product.image) {
    productImage.src = product.image;
    productImage.alt = product.title;
    productImage.hidden = false;
    productPlaceholder.hidden = true;
  }

  productCategory.textContent = formatCategory(product.category);
  productTitle.textContent = product.title;
  productPrice.textContent = formatPrice(product.price);
  productDescription.textContent = product.description;

  updateBuyControls();
  productSection.hidden = false;
};

const loadProduct = async function () {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    loadingText.hidden = true;
    notFoundSection.hidden = false;
    return;
  }

  try {
    const product = await get(`/products/${id}`);
    const user = getUser();
    const canViewUnapproved = user && (user.role === 'admin' || user.id === product.sellerId);

    if (!product.isApproved && !canViewUnapproved) {
      notFoundSection.hidden = false;
      return;
    }

    renderProduct(product);
  } catch (error) {
    if (error.message.includes('404')) {
      notFoundSection.hidden = false;
    } else {
      errorBox.textContent = 'Could not load product: ' + error.message;
    }
  } finally {
    loadingText.hidden = true;
  }
};

buyBtn.addEventListener('click', function () {
  buyError.textContent = '';
  buySuccessBox.hidden = true;

  if (!isLoggedIn() || !getUser()) {
    window.location.href = '/pages/login.html';
    return;
  }

  const quantity = Number(quantityInput.value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    buyError.textContent = 'Please enter a valid quantity (at least 1).';
    return;
  }
  if (quantity > currentProduct.stock) {
    buyError.textContent = `Only ${currentProduct.stock} left in stock.`;
    return;
  }

  modalProduct.textContent = currentProduct.title;
  modalQuantity.textContent = quantity;
  modalTotal.textContent = formatPrice(currentProduct.price * quantity);
  paymentModal.showModal();
});

cancelPaymentBtn.addEventListener('click', function () {
  paymentModal.close();
});

confirmPaymentBtn.addEventListener('click', async function () {
  buyError.textContent = '';
  confirmPaymentBtn.disabled = true;
  confirmPaymentBtn.textContent = 'Processing...';

  try {
    const freshUser = await requireLogin();
    if (!freshUser) return;

    const quantity = Number(quantityInput.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > currentProduct.stock) {
      paymentModal.close();
      buyError.textContent = 'Invalid quantity or not enough stock.';
      return;
    }

    const totalAmount = currentProduct.price * quantity;

    await post('/orders', {
      productId: currentProduct.id,
      userId: freshUser.id,
      quantity,
      totalAmount,
    });

    const newStock = currentProduct.stock - quantity;
    await patch(`/products/${currentProduct.id}`, { stock: newStock });

    currentProduct.stock = newStock;
    updateBuyControls();
    paymentModal.close();

    buySuccessText.textContent = `Order placed! You bought ${quantity} for ${formatPrice(totalAmount)}.`;
    buySuccessBox.hidden = false;
  } catch (error) {
    paymentModal.close();
    buyError.textContent = 'Purchase failed: ' + error.message;
  } finally {
    confirmPaymentBtn.disabled = false;
    confirmPaymentBtn.textContent = 'Confirm & pay';
  }
});

loadProduct();
