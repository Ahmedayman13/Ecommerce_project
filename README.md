# MediCare — Medical Equipment & Home Care eCommerce Platform

A role-based eCommerce web application for buying and selling medical equipment and home care supplies, built with HTML5, Tailwind CSS, ES6+ JavaScript, and `json-server-auth`.

## Features by Role

### Guest
- Browse approved products only (`isApproved: true`)
- Search products by keyword (`?q=`)
- Filter by category (`monitoring`, `first-aid`, `home-care`, `mobility-support`, `respiratory`)
- Sort products by price (low to high / high to low)
- View product details (redirected to login when trying to buy)

### Registered User (Buyer & Seller)
- Register and log in with JWT authentication (`json-server-auth`)
- Banned users (`isActive: false`) are blocked from logging in and accessing protected pages
- **Buy products:** select quantity (up to available stock), confirm via mock payment dialog, create order (`POST /orders`), and reduce stock (`PATCH /products/:id`)
- **Order history:** view past purchases with product info, quantity, and total amount
- **Sell products:** add new products with Base64 image upload and preview (saved as `isApproved: false` until admin approval)
- **Manage products:** view own listings with status badge (Approved / Pending), update stock inline, edit product details, and view orders per product

### Admin
- Protected dashboard (`requireAdmin()` guard)
- **Users:** view all users and ban active users (`isActive: false`, cannot ban self)
- **Products:** view all products, approve, reject, or delete products
- **Orders:** view all customer orders across the platform

## Tech Stack
- **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES6+)
- **Backend:** `json-server@0.17.4` + `json-server-auth`

## Setup & Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Ahmedayman13/Ecommerce_project.git
   cd Ecommerce_project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend server (runs on `http://localhost:3000`):
   ```bash
   npm start
   ```

4. Open `index.html` using VS Code **Live Server** (or any local static server).

## Demo Credentials

- **Admin:** `ah.tantawy138@gmail.com` / `00112233`
- **Active User:** `hanyabdulrahman@gmail.com` (or register a new account via `/pages/register.html`)
- **Banned User:** `ibrahimkhalil@gmail.com`

## Folder Structure

```text
├── index.html                 # Home page (approved catalog, search, filter, sort)
├── db.json                    # Seed database (users, products, orders)
├── package.json
├── css/
│   └── style.css              # Shared custom CSS rules
├── js/
│   ├── api.js                 # Fetch wrapper (get, post, patch, del) + Bearer token
│   ├── auth.js                # Session helpers, logout, requireLogin, requireAdmin
│   ├── utils.js               # formatPrice, debounce
│   ├── tailwind-config.js     # MediCare theme tokens
│   ├── navbar.js              # Role-based header navigation
│   ├── show-password.js       # Password visibility toggle
│   ├── product-card.js        # Reusable product card builder
│   ├── home.js                # Home catalog logic
│   ├── login.js               # Login form logic
│   ├── register.js            # Registration form logic
│   ├── add-product.js         # Create product + Base64 image
│   ├── product-details.js     # Product details + mock payment purchase flow
│   ├── orders.js              # Buyer order history
│   ├── my-products.js         # Seller product management & product orders
│   └── admin.js               # Admin dashboard (users, products, orders)
└── pages/
    ├── login.html
    ├── register.html
    ├── add-product.html
    ├── product-details.html
    ├── orders.html
    ├── my-products.html
    └── admin.html
```

## API Endpoints Used
- `POST /register`, `POST /login`
- `GET /users`, `GET /users/:id`, `PATCH /users/:id`
- `GET /products`, `GET /products/:id`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id`
- `GET /orders`, `POST /orders`
