# Recipe-to-Cart (Neon Recipe Cart)

A full-stack, multi-vendor **food ordering, grocery delivery, and AI meal-planning** web application built with **React 19, Vite, Tailwind CSS, Node.js, Express 5, and MongoDB**.

Recipe-to-Cart connects **Customers**, **Restaurant Owners**, **Grocery Shop Owners**, and **Administrators** in one platform—allowing users to generate custom recipes with **Google Gemini AI**, match recipe ingredients directly to in-stock store items, browse menus by individual restaurant or grocery shop, calculate distance and estimated delivery times from their selected location, and complete orders via **Razorpay** or **Cash on Delivery (COD)**.

---

## Table of Contents

- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [API Overview](#api-overview)
- [Getting Started (How to Run)](#getting-started-how-to-run)
  - [Prerequisites](#prerequisites)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Configure Backend Environment Variables](#2-configure-backend-environment-variables)
  - [3. Install Dependencies](#3-install-dependencies)
  - [4. Start the Backend Server](#4-start-the-backend-server)
  - [5. Start the Frontend Client](#5-start-the-frontend-client)
- [Available Scripts](#available-scripts)

---

## Key Features

### Customer Portal (`/`, `/products`, `/recipes`, `/cart`, `/checkout`, `/orders`)
- **Partner-Specific Store Browsing**: Separate **Restaurants** and **Shops** dropdown selectors with **List of Items** filtering so customers can view only the items stocked/prepared by a specific outlet.
- **Live Location, Distance & ETA**: Customers can set a delivery location via live browser GPS, preset hubs, or a custom address (`LocationModal`). Product cards, detail pages, and the interactive cart map (`RealTimeCartMap`) calculate distance (`km`) and delivery ETA dynamically.
- **AI Recipe Generator**: Uses Google Gemini (`@google/genai`) with a deterministic local fallback to generate structured recipes (ingredients, quantities, instructions) based on available ingredients, dietary preference (`Vegetarian`, `Non-Vegetarian`, `Vegan`, `Eggetarian`), cooking time, and servings.
- **Ingredient-to-Cart Matching**: Compares a recipe's ingredient list against live available store products, highlights available vs. missing items, and lets customers add matched products straight to their cart.
- **Cart & Checkout**: Quantity controls, stock checks, automatic delivery fee calculation (free delivery on orders `>= ₹500`, otherwise `₹40`), and payment via **Razorpay Online Checkout** (with server-side HMAC signature verification) or **Cash on Delivery (COD)**.
- **Email OTP & Password Auth**: Supports standard login, email OTP verification for registration/login/password reset via Nodemailer, and profile editing.
- **Responsive Design**: Adapts cleanly across desktops, tablets (`<= 1024px` / `<= 900px`), and mobile phones (`<= 768px` / `<= 520px` / `<= 390px`).

### Restaurant Partner Portal (`/restaurant/*`)
- Dedicated restaurant registration/login with OTP verification (`role: "restaurant"`).
- **Dashboard Overview**: Order counts, pending/preparing count, total/today earnings, 7-day earnings bar chart, and recent orders.
- **Menu Management**: Add, edit, delete, and toggle availability of dishes with pricing, discounts, stock, units, and categories.
- **Scoped Order Management**: Displays only the items belonging to that restaurant within customer orders and advances order statuses (`Placed` → `Confirmed` → `Preparing` → `Out for Delivery` → `Delivered` / `Cancelled`).

### Grocery Shop Partner Portal (`/shop/*`)
- Dedicated grocery store registration/login with OTP verification (`role: "shop"`).
- **Dashboard & Inventory Valuation**: Stock health metrics (available, low stock, out of stock, total inventory value) and 7-day sales trends.
- **Grocery & Category Management**: Add/update grocery items, manage stock levels, toggle stock availability, and create/browse categories.
- **Scoped Customer Orders**: Displays only the grocery items belonging to that shop within customer orders and updates fulfillment stages.

### Admin Panel (`/admin/*`)
- Protected administrator dashboard (`role: "admin"`).
- Manage global products, inventory stock, categories, customer accounts, orders, deliveries, and activate/deactivate Restaurant and Grocery Shop partners.
- Collapsible desktop sidebar and slide-over mobile/tablet drawer navigation.

---

## How It Works

1. **Partner Onboarding & Catalog Setup**:
   - Restaurant Owners and Grocery Shop Owners register via their portals (verified via 6-digit email OTP) and list dishes or grocery products linked to their `owner` user ID.
2. **Customer Discovery & Location Routing**:
   - The frontend fetches products (`GET /api/products`) and active outlets (`GET /api/products/stores`).
   - Selecting a location updates `LocationContext`, which computes outlet distance and estimated delivery time across the Home map, Products grid, and Product Details view.
   - Selecting a restaurant or shop via **Restaurants / Shops → List of Items** filters the catalog strictly to that partner's `owner` ID.
3. **AI Meal Planning & Ingredient Matching**:
   - Submitting ingredients on `/recipes/generate` calls `POST /api/recipes/generate`. Gemini AI (or the structured fallback if no key/quota is available) saves the recipe to MongoDB.
   - `GET /api/ingredients/match/:recipeId` runs `ingredientMatchingService` against the `Product` collection so customers can add missing ingredients straight to their MongoDB-backed `Cart`.
4. **Order Placement & Vendor Scoping**:
   - On `POST /api/orders/place` (or Razorpay verification `POST /api/orders/verify-payment`), `orderController` validates live stock, records `restaurantOwner` (`product.owner`) on every item, decrements product stock, and clears the cart.
   - Restaurant and Shop order endpoints (`GET /api/restaurant/orders`, `GET /api/shop/orders`) filter each order's `items` to that specific partner so every outlet only sees and fulfills its own items.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router v7, Axios, Tailwind CSS v4, Lucide React |
| **Backend** | Node.js, Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors` |
| **Database** | MongoDB / MongoDB Atlas |
| **AI Integration** | Google Gemini API (`@google/genai`) |
| **Payments** | Razorpay Node SDK + Razorpay Checkout (`checkout.js`) |
| **Email / OTP** | Nodemailer (Gmail SMTP / Custom SMTP / Ethereal dev fallback) |

---

## Folder Structure

```text
recipe-to-cart/
├── README.md
├── client/                              # React + Vite frontend
│   ├── index.html                       # Entry HTML (includes Razorpay SDK)
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                      # Customer, Restaurant, Shop & Admin routes
│       ├── main.jsx
│       ├── index.css                    # Base & layout styles
│       ├── styles/
│       │   └── theme.css                # Cyberpunk neon theme & responsive breakpoints
│       ├── assets/                      # Static media & placeholder images
│       ├── components/
│       │   ├── Footer.jsx
│       │   ├── LocationModal.jsx        # GPS / hub / custom delivery address selector
│       │   └── RealTimeCartMap.jsx      # Interactive outlet radar & OpenStreetMap view
│       ├── context/
│       │   ├── AuthContext.jsx / useAuth.js
│       │   ├── CartContext.jsx / useCart.js
│       │   └── LocationContext.jsx / useLocation.js
│       ├── layouts/
│       │   ├── CustomerLayout.jsx
│       │   ├── RestaurantLayout.jsx
│       │   ├── ShopLayout.jsx
│       │   └── AdminLayout.jsx
│       ├── services/
│       │   └── api.js                   # Axios client (http://localhost:5000/api + JWT)
│       └── pages/
│           ├── customer/                # Home, Products, ProductDetails, Cart, Checkout,
│           │                            # MyOrders, OrderDetails, Recipes, GenerateRecipe,
│           │                            # RecipeDetails, IngredientMatching, Profile, Auth
│           ├── restaurant/              # RestaurantDashboard, RestaurantMenu, RestaurantOrders,
│           │                            # RestaurantProfile, RestaurantLogin, RestaurantRegister
│           ├── shop/                    # ShopDashboard, ShopProducts, ShopCategories,
│           │                            # ShopOrders, ShopProfile, ShopLogin, ShopRegister
│           └── admin/                   # AdminDashboard, AdminProducts, Inventory, Categories,
│                                        # AdminOrders, Deliveries, AdminRestaurants, AdminShops, Customers
└── server/                              # Express + MongoDB backend
    ├── index.js                         # Express app, CORS, route mounts & auto-admin bootstrap
    ├── package.json
    ├── config/
    │   └── db.js                        # MongoDB Atlas connection
    ├── middleware/
    │   ├── authMiddleware.js            # JWT protect & role-based authorization
    │   └── errorMiddleware.js
    ├── models/                          # User, Product, Category, Cart, Order, Recipe, Otp
    ├── controllers/                     # auth, user, admin, adminOrder, product, category,
    │                                    # cart, order, recipe, ingredient, restaurant, shop
    ├── routes/                          # Express route definitions for /api/*
    ├── services/
    │   ├── emailService.js              # OTP email dispatcher (SMTP / Ethereal fallback)
    │   ├── geminiService.js             # Gemini AI recipe generator + fallback
    │   └── ingredientMatchingService.js # Recipe ingredient to store product matcher
    └── utils/
        └── createAdmin.js               # CLI script to seed an admin account
```

---

## API Overview

Base URL: `http://localhost:5000/api`

| Prefix | Purpose |
| :--- | :--- |
| `/api/health` | API health check |
| `/api/auth` | Customer/Partner registration, login, OTP verification & password reset |
| `/api/users` | Customer profile retrieval & updates |
| `/api/categories` | Public active grocery/menu categories |
| `/api/products` | Public product catalog & active restaurant/shop list (`/stores`) |
| `/api/recipes` | AI recipe generation, user recipes & recipe details |
| `/api/ingredients` | Recipe ingredient-to-product matching (`/match/:recipeId`) |
| `/api/cart` | Cart retrieval, add, quantity update, remove & clear |
| `/api/orders` | COD & Razorpay order creation, payment verification, history & cancellation |
| `/api/restaurant` | Restaurant dashboard stats, menu CRUD, scoped orders & profile |
| `/api/shop` | Shop dashboard stats, grocery/stock CRUD, categories, scoped orders & profile |
| `/api/admin` | Admin products, customers, restaurants, shops & partner status toggles |
| `/api/admin/orders` | Admin order management & status updates |

---

## Getting Started (How to Run)

### Prerequisites
- **Node.js** `v18+` (with `npm`)
- **MongoDB Atlas** connection string (or local MongoDB instance)
- Optional keys for full integrations:
  - **Google Gemini API Key** (for live AI recipe generation; falls back gracefully if omitted)
  - **Razorpay Test/Live Keys** (required only for online card/UPI checkout; COD works out of the box)
  - **Gmail App Password / SMTP credentials** (for real email OTPs; falls back to Ethereal test accounts in development)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/recipe-to-cart.git
cd recipe-to-cart
```

### 2. Configure Backend Environment Variables

Create a `.env` file inside `server/` (`server/.env`) with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173

# Optional: Auto-seeded Admin Account on Server Start
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourSecureAdminPassword

# Optional: Google Gemini AI Recipe Generation
GEMINI_API_KEY=your_gemini_api_key

# Optional: Razorpay Online Checkout
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Optional: Email OTP Delivery (uses Ethereal test inbox if omitted)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
# Or custom SMTP:
# SMTP_HOST=smtp.example.com
# SMTP_PORT=587
# SMTP_USER=your_smtp_user
# SMTP_PASS=your_smtp_password
```

> **Note:** Never commit `server/.env` to GitHub. Ensure `.env` is listed in `.gitignore`.

### 3. Install Dependencies

Open a terminal and install packages for both `server` and `client`:

```bash
cd server
npm install

cd ../client
npm install
```

### 4. Start the Backend Server

From the `server/` directory:

```bash
npm run dev
```

Or for standard Node execution:

```bash
npm start
```

The API server starts on `http://localhost:5000` (health check available at `http://localhost:5000/api/health`). If `ADMIN_EMAIL` is set in `server/.env`, `server/index.js` automatically ensures the admin account exists on startup. You can also run the standalone seed script:

```bash
npm run create-admin
```

### 5. Start the Frontend Client

Open a second terminal, navigate to `client/`, and start the Vite development server:

```bash
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Available Scripts

### Backend (`server/package.json`)
- `npm start` — Run the Express server with `node index.js`
- `npm run dev` — Run the Express server with `nodemon index.js`
- `npm run create-admin` — Run `node utils/createAdmin.js`

### Frontend (`client/package.json`)
- `npm run dev` — Start the Vite development server (`http://localhost:5173`)
- `npm run build` — Build production bundle into `client/dist`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint across the client codebase
