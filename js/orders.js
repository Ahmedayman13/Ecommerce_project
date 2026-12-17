// Order history page: only logged-in users can access this page.

const loadingText = document.querySelector('#loading');
const errorBox = document.querySelector('#error');
const ordersList = document.querySelector('#orders-list');
const emptyState = document.querySelector('#empty-state');

const createOrderCard = function (order) {
  const card = document.querySelector('#order-card-template').content.cloneNode(true);
  const field = (name) => card.querySelector(`[data-field="${name}"]`);

  field('order-id').textContent = `Order #${order.id}`;
  field('quantity').textContent = `Quantity: ${order.quantity}`;
  field('total').textContent = formatPrice(order.totalAmount);

  if (order.product) {
    field('title').textContent = order.product.title;
    field('link').href = `/pages/product-details.html?id=${order.product.id}`;

    if (order.product.image) {
      field('image').src = order.product.image;
      field('image').alt = order.product.title;
      field('image').hidden = false;
      field('placeholder').hidden = true;
    }
  } else {
    field('title').textContent = `Product #${order.productId} (no longer available)`;
    field('link').hidden = true;
  }

  return card;
};

const loadOrders = async function () {
  const user = await requireLogin();
  if (!user) return;

  try {
    const orders = await get(`/orders?userId=${user.id}&_expand=product`);
    // Show newest orders first
    orders.reverse();

    ordersList.replaceChildren(...orders.map(createOrderCard));
    ordersList.hidden = orders.length === 0;
    emptyState.hidden = orders.length > 0;
  } catch (error) {
    errorBox.textContent = 'Could not load orders: ' + error.message;
  } finally {
    loadingText.hidden = true;
  }
};

loadOrders();
