// Add product page: only logged-in users can access this page.

const form = document.querySelector('#add-product-form');
const imageInput = document.querySelector('#image');
const previewBox = document.querySelector('#preview-box');
const imagePreview = document.querySelector('#image-preview');
const errorBox = document.querySelector('#error');
const successBox = document.querySelector('#success');
const submitBtn = document.querySelector('#submit-btn');

const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024; // 1.5 MB
let currentUser = null;
let imageBase64 = '';

// Make sure the user is logged in and not banned
const initPage = async function () {
  currentUser = await requireLogin();
};

// Read the chosen image as Base64 and show a small preview
imageInput.addEventListener('change', function () {
  errorBox.textContent = '';
  const file = imageInput.files[0];

  if (!file) {
    imageBase64 = '';
    previewBox.hidden = true;
    imagePreview.src = '';
    return;
  }

  if (file.size > MAX_IMAGE_SIZE) {
    errorBox.textContent = 'Image is too large. Please choose an image smaller than 1.5 MB.';
    imageInput.value = '';
    imageBase64 = '';
    previewBox.hidden = true;
    return;
  }

  const reader = new FileReader();
  reader.onload = function () {
    imageBase64 = reader.result;
    imagePreview.src = imageBase64;
    previewBox.hidden = false;
  };
  reader.readAsDataURL(file);
});

form.addEventListener('submit', async function (event) {
  event.preventDefault();
  errorBox.textContent = '';
  successBox.textContent = '';

  if (!currentUser) {
    currentUser = await requireLogin();
    if (!currentUser) return;
  }

  const title = document.querySelector('#title').value.trim();
  const description = document.querySelector('#description').value.trim();
  const category = document.querySelector('#category').value;
  const priceValue = document.querySelector('#price').value.trim();
  const stockValue = document.querySelector('#stock').value.trim();

  if (title === '') {
    errorBox.textContent = 'Please enter a product title.';
    return;
  }
  if (description === '') {
    errorBox.textContent = 'Please enter a product description.';
    return;
  }
  if (category === '') {
    errorBox.textContent = 'Please choose a category.';
    return;
  }

  const price = Number(priceValue);
  if (priceValue === '' || Number.isNaN(price) || price <= 0) {
    errorBox.textContent = 'Please enter a valid price greater than 0.';
    return;
  }

  const stock = Number(stockValue);
  if (stockValue === '' || !Number.isInteger(stock) || stock < 0) {
    errorBox.textContent = 'Stock must be a whole number (0 or more).';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    await post('/products', {
      title,
      description,
      category,
      price,
      stock,
      image: imageBase64,
      sellerId: currentUser.id,
      isApproved: false,
    });

    form.reset();
    imageBase64 = '';
    previewBox.hidden = true;
    imagePreview.src = '';
    successBox.textContent = 'Product submitted! Waiting for admin approval.';
  } catch (error) {
    errorBox.textContent = 'Could not add product: ' + error.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit product';
  }
});

initPage();
