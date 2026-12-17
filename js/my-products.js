// My products page: sellers can view their products, update stock, edit, and see orders.

const loadingText = document.querySelector('#loading');
const errorBox = document.querySelector('#error');
const successBox = document.querySelector('#success');
const productsList = document.querySelector('#products-list');
const emptyState = document.querySelector('#empty-state');

const editModal = document.querySelector('#edit-modal');
const editForm = document.querySelector('#edit-form');
const editTitle = document.querySelector('#edit-title');
const editDescription = document.querySelector('#edit-description');
const editCategory = document.querySelector('#edit-category');
const editPrice = document.querySelector('#edit-price');
const editStock = document.querySelector('#edit-stock');
const editImageInput = document.querySelector('#edit-image');
const editError = document.querySelector('#edit-error');
const cancelEditBtn = document.querySelector('#cancel-edit');
const saveEditBtn = document.querySelector('#save-edit');

const ordersModal = document.querySelector('#orders-modal');
const ordersModalTitle = document.querySelector('#orders-modal-title');
const ordersLoading = document.querySelector('#orders-loading');
const ordersEmpty = document.querySelector('#orders-empty');
const ordersTableWrap = document.querySelector('#orders-table-wrap');
const ordersTableBody = document.querySelector('#orders-table-body');
const closeOrdersBtn = document.querySelector('#close-orders');

const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;
let currentUser = null;
let editingProduct = null;
let newImageBase64 = '';

const createProductRow = function (product) {
  const row = document.querySelector('#my-product-template').content.cloneNode(true);
  const field = (name) => row.querySelector(`[data-field="${name}"]`);

  field('title').textContent = product.title;
  field('price').textContent = formatPrice(product.price);
  field('category').textContent = product.category;
  field('badge-approved').hidden = !product.isApproved;
  field('badge-pending').hidden = product.isApproved;

  if (product.image) {
    field('image').src = product.image;
    field('image').alt = product.title;
    field('image').hidden = false;
    field('placeholder').hidden = true;
  }

  const stockInput = field('stock-input');
  stockInput.value = product.stock;

  const saveStockBtn = field('save-stock-btn');
  saveStockBtn.addEventListener('click', async function () {
    errorBox.textContent = '';
    successBox.textContent = '';

    const newStock = Number(stockInput.value);
    if (stockInput.value === '' || !Number.isInteger(newStock) || newStock < 0) {
      errorBox.textContent = 'Stock must be a whole number (0 or more).';
      return;
    }

    saveStockBtn.disabled = true;
    try {
      await patch(`/products/${product.id}`, { stock: newStock });
      product.stock = newStock;
      successBox.textContent = `Updated stock for "${product.title}" to ${newStock}.`;
    } catch (error) {
      errorBox.textContent = 'Could not update stock: ' + error.message;
    } finally {
      saveStockBtn.disabled = false;
    }
  });

  field('edit-btn').addEventListener('click', function () {
    if (product.sellerId !== currentUser.id) return;
    openEditModal(product);
  });

  field('orders-btn').addEventListener('click', function () {
    openOrdersModal(product);
  });

  return row;
};

const loadMyProducts = async function () {
  loadingText.hidden = false;
  errorBox.textContent = '';

  try {
    const products = await get(`/products?sellerId=${currentUser.id}`);
    productsList.replaceChildren(...products.map(createProductRow));
    productsList.hidden = products.length === 0;
    emptyState.hidden = products.length > 0;
  } catch (error) {
    errorBox.textContent = 'Could not load your products: ' + error.message;
  } finally {
    loadingText.hidden = true;
  }
};

const openEditModal = function (product) {
  editingProduct = product;
  newImageBase64 = '';
  editError.textContent = '';

  editTitle.value = product.title;
  editDescription.value = product.description;
  editCategory.value = product.category;
  editPrice.value = product.price;
  editStock.value = product.stock;
  editImageInput.value = '';

  editModal.showModal();
};

editImageInput.addEventListener('change', function () {
  editError.textContent = '';
  const file = editImageInput.files[0];
  if (!file) {
    newImageBase64 = '';
    return;
  }
  if (file.size > MAX_IMAGE_SIZE) {
    editError.textContent = 'Image is too large (max 1.5 MB).';
    editImageInput.value = '';
    newImageBase64 = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function () {
    newImageBase64 = reader.result;
  };
  reader.readAsDataURL(file);
});

cancelEditBtn.addEventListener('click', function () {
  editModal.close();
});

editForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  editError.textContent = '';

  if (!editingProduct || editingProduct.sellerId !== currentUser.id) return;

  const title = editTitle.value.trim();
  const description = editDescription.value.trim();
  const category = editCategory.value;
  const price = Number(editPrice.value);
  const stock = Number(editStock.value);

  if (!title || !description || !category) {
    editError.textContent = 'Title, description, and category are required.';
    return;
  }
  if (Number.isNaN(price) || price <= 0) {
    editError.textContent = 'Price must be greater than 0.';
    return;
  }
  if (!Number.isInteger(stock) || stock < 0) {
    editError.textContent = 'Stock must be a whole number (0 or more).';
    return;
  }

  const updates = { title, description, category, price, stock };
  if (newImageBase64) {
    updates.image = newImageBase64;
  }

  saveEditBtn.disabled = true;
  saveEditBtn.textContent = 'Saving...';

  try {
    await patch(`/products/${editingProduct.id}`, updates);
    editModal.close();
    successBox.textContent = `Saved changes to "${title}".`;
    await loadMyProducts();
  } catch (error) {
    editError.textContent = 'Could not save changes: ' + error.message;
  } finally {
    saveEditBtn.disabled = false;
    saveEditBtn.textContent = 'Save changes';
  }
});

const openOrdersModal = async function (product) {
  ordersModalTitle.textContent = `Orders for ${product.title}`;
  ordersLoading.hidden = false;
  ordersEmpty.hidden = true;
  ordersTableWrap.hidden = true;
  ordersTableBody.innerHTML = '';
  ordersModal.showModal();

  try {
    const orders = await get(`/orders?productId=${product.id}&_expand=user`);
    if (orders.length === 0) {
      ordersEmpty.hidden = false;
      return;
    }

    orders.forEach((order) => {
      const tr = document.createElement('tr');

      const tdId = document.createElement('td');
      tdId.className = 'px-4 py-3 font-mono';
      tdId.textContent = `#${order.id}`;

      const tdBuyer = document.createElement('td');
      tdBuyer.className = 'px-4 py-3';
      tdBuyer.textContent = order.user ? order.user.name : `User #${order.userId}`;

      const tdQty = document.createElement('td');
      tdQty.className = 'px-4 py-3';
      tdQty.textContent = order.quantity;

      const tdTotal = document.createElement('td');
      tdTotal.className = 'px-4 py-3 font-bold text-primary';
      tdTotal.textContent = formatPrice(order.totalAmount);

      tr.append(tdId, tdBuyer, tdQty, tdTotal);
      ordersTableBody.appendChild(tr);
    });

    ordersTableWrap.hidden = false;
  } catch (error) {
    ordersEmpty.textContent = 'Could not load orders: ' + error.message;
    ordersEmpty.hidden = false;
  } finally {
    ordersLoading.hidden = true;
  }
};

closeOrdersBtn.addEventListener('click', function () {
  ordersModal.close();
});

const initPage = async function () {
  currentUser = await requireLogin();
  if (!currentUser) return;
  await loadMyProducts();
};

initPage();
