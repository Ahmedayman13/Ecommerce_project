// Admin dashboard: only admins can access this page.

const tabButtons = document.querySelectorAll('.tab-btn');
const panels = {
  users: document.querySelector('#panel-users'),
  products: document.querySelector('#panel-products'),
  orders: document.querySelector('#panel-orders'),
};

const loadingText = document.querySelector('#loading');
const errorBox = document.querySelector('#error');
const successBox = document.querySelector('#success');

const usersBody = document.querySelector('#users-body');
const productsBody = document.querySelector('#products-body');
const ordersBody = document.querySelector('#orders-body');

const confirmModal = document.querySelector('#confirm-modal');
const confirmTitle = document.querySelector('#confirm-title');
const confirmMessage = document.querySelector('#confirm-message');
const confirmCancelBtn = document.querySelector('#confirm-cancel');
const confirmOkBtn = document.querySelector('#confirm-ok');

let currentAdmin = null;

// Opens the styled <dialog> popup and resolves true/false when the admin chooses
const askConfirm = function ({ title, message, confirmText, confirmClass }) {
  confirmTitle.textContent = title;
  confirmMessage.textContent = message;
  confirmOkBtn.textContent = confirmText;
  confirmOkBtn.className = `inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded font-label text-label-md hover:opacity-90 ${confirmClass}`;

  return new Promise((resolve) => {
    const cleanup = function (result) {
      confirmOkBtn.removeEventListener('click', onOk);
      confirmCancelBtn.removeEventListener('click', onCancel);
      confirmModal.removeEventListener('cancel', onCancel);
      confirmModal.close();
      resolve(result);
    };

    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);

    confirmOkBtn.addEventListener('click', onOk);
    confirmCancelBtn.addEventListener('click', onCancel);
    confirmModal.addEventListener('cancel', onCancel);
    confirmModal.showModal();
  });
};

// Switch between Users, Products, and Orders tabs
tabButtons.forEach((btn) => {
  btn.addEventListener('click', function () {
    const selectedTab = btn.dataset.tab;

    tabButtons.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.tab === selectedTab);
    });

    Object.keys(panels).forEach((name) => {
      panels[name].hidden = name !== selectedTab;
    });
  });
});

// Helper to create a table cell with text
const makeCell = function (text, extraClass = '') {
  const td = document.createElement('td');
  td.className = `px-4 py-3 ${extraClass}`.trim();
  td.textContent = text;
  return td;
};

// Helper to create a status badge
const makeBadge = function (text, style) {
  const span = document.createElement('span');
  const styles = {
    success: 'bg-success-container text-on-success-container',
    warning: 'bg-warning-container text-on-warning-container',
    danger: 'bg-danger-container text-on-danger-container',
  };
  span.className = `inline-flex items-center px-3 py-1 rounded-full font-label text-label-md ${styles[style]}`;
  span.textContent = text;
  return span;
};

const renderUsers = function (users) {
  usersBody.innerHTML = '';

  users.forEach((user) => {
    const tr = document.createElement('tr');

    tr.append(
      makeCell(`#${user.id}`, 'font-mono'),
      makeCell(user.name),
      makeCell(user.email),
      makeCell(user.role)
    );

    const statusTd = document.createElement('td');
    statusTd.className = 'px-4 py-3';
    statusTd.appendChild(
      user.isActive ? makeBadge('Active', 'success') : makeBadge('Banned', 'danger')
    );
    tr.appendChild(statusTd);

    const actionTd = document.createElement('td');
    actionTd.className = 'px-4 py-3';

    if (user.id === currentAdmin.id) {
      const youText = document.createElement('span');
      youText.className = 'text-muted font-label text-label-md';
      youText.textContent = 'You';
      actionTd.appendChild(youText);
    } else {
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      if (user.isActive) {
        actionBtn.className =
          'min-h-[38px] px-3 py-1.5 rounded bg-danger text-on-danger hover:opacity-90 font-label text-label-md';
        actionBtn.textContent = 'Ban';
        actionBtn.addEventListener('click', () => handleSetUserActive(user, false));
      } else {
        actionBtn.className =
          'min-h-[38px] px-3 py-1.5 rounded bg-success text-on-success hover:opacity-90 font-label text-label-md';
        actionBtn.textContent = 'Unban';
        actionBtn.addEventListener('click', () => handleSetUserActive(user, true));
      }
      actionTd.appendChild(actionBtn);
    }

    tr.appendChild(actionTd);
    usersBody.appendChild(tr);
  });
};

const handleSetUserActive = async function (user, active) {
  errorBox.textContent = '';
  successBox.textContent = '';

  const confirmed = await askConfirm({
    title: active ? 'Unban user' : 'Ban user',
    message: active
      ? `Are you sure you want to unban ${user.name}? They will be able to log in again.`
      : `Are you sure you want to ban ${user.name}? They will no longer be able to log in.`,
    confirmText: active ? 'Unban' : 'Ban',
    confirmClass: active ? 'bg-success text-on-success' : 'bg-danger text-on-danger',
  });

  if (!confirmed) return;

  try {
    await patch(`/users/${user.id}`, { isActive: active });
    successBox.textContent = active
      ? `${user.name} has been unbanned.`
      : `${user.name} has been banned.`;
    await loadUsers();
  } catch (error) {
    errorBox.textContent = 'Could not update user: ' + error.message;
  }
};

const renderProducts = function (products) {
  productsBody.innerHTML = '';

  products.forEach((product) => {
    const tr = document.createElement('tr');

    tr.append(
      makeCell(`#${product.id}`, 'font-mono'),
      makeCell(product.title, 'font-bold'),
      makeCell(product.category),
      makeCell(formatPrice(product.price), 'tabular-nums'),
      makeCell(product.stock)
    );

    const statusTd = document.createElement('td');
    statusTd.className = 'px-4 py-3';
    statusTd.appendChild(
      product.isApproved
        ? makeBadge('Approved', 'success')
        : makeBadge('Pending', 'warning')
    );
    tr.appendChild(statusTd);

    const actionTd = document.createElement('td');
    actionTd.className = 'px-4 py-3';

    const btnGroup = document.createElement('div');
    btnGroup.className = 'flex flex-wrap gap-2';

    if (!product.isApproved) {
      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.className =
        'min-h-[38px] px-3 py-1.5 rounded bg-success text-on-success hover:opacity-90 font-label text-label-md';
      approveBtn.textContent = 'Approve';
      approveBtn.addEventListener('click', () => handleSetApproval(product, true));
      btnGroup.appendChild(approveBtn);
    } else {
      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className =
        'min-h-[38px] px-3 py-1.5 rounded border border-border-strong bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md';
      rejectBtn.textContent = 'Reject';
      rejectBtn.addEventListener('click', () => handleSetApproval(product, false));
      btnGroup.appendChild(rejectBtn);
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className =
      'min-h-[38px] px-3 py-1.5 rounded bg-danger text-on-danger hover:opacity-90 font-label text-label-md';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => handleDeleteProduct(product));
    btnGroup.appendChild(deleteBtn);

    actionTd.appendChild(btnGroup);
    tr.appendChild(actionTd);
    productsBody.appendChild(tr);
  });
};

const handleSetApproval = async function (product, approved) {
  errorBox.textContent = '';
  successBox.textContent = '';

  try {
    await patch(`/products/${product.id}`, { isApproved: approved });
    successBox.textContent = approved
      ? `"${product.title}" is now approved.`
      : `"${product.title}" has been rejected.`;
    await loadProducts();
  } catch (error) {
    errorBox.textContent = 'Could not update product: ' + error.message;
  }
};

const handleDeleteProduct = async function (product) {
  errorBox.textContent = '';
  successBox.textContent = '';

  const confirmed = await askConfirm({
    title: 'Delete product',
    message: `Are you sure you want to permanently delete "${product.title}"?`,
    confirmText: 'Delete',
    confirmClass: 'bg-danger text-on-danger',
  });

  if (!confirmed) return;

  try {
    await del(`/products/${product.id}`);
    successBox.textContent = `"${product.title}" was deleted.`;
    await loadProducts();
  } catch (error) {
    errorBox.textContent = 'Could not delete product: ' + error.message;
  }
};

const renderOrders = function (orders) {
  ordersBody.innerHTML = '';

  orders.forEach((order) => {
    const tr = document.createElement('tr');
    const productName = order.product
      ? order.product.title
      : `Product #${order.productId} (deleted)`;
    const buyerName = order.user ? order.user.name : `User #${order.userId}`;

    tr.append(
      makeCell(`#${order.id}`, 'font-mono'),
      makeCell(productName),
      makeCell(buyerName),
      makeCell(order.quantity),
      makeCell(formatPrice(order.totalAmount), 'font-bold text-primary tabular-nums')
    );

    ordersBody.appendChild(tr);
  });
};

const loadUsers = async function () {
  const users = await get('/users');
  renderUsers(users);
};

const loadProducts = async function () {
  const products = await get('/products');
  renderProducts(products);
};

const loadOrders = async function () {
  const orders = await get('/orders?_expand=product&_expand=user');
  orders.reverse();
  renderOrders(orders);
};

const initDashboard = async function () {
  currentAdmin = await requireAdmin();
  if (!currentAdmin) return;

  try {
    await Promise.all([loadUsers(), loadProducts(), loadOrders()]);
  } catch (error) {
    errorBox.textContent = 'Could not load dashboard data: ' + error.message;
  } finally {
    loadingText.hidden = true;
  }
};

initDashboard();
