# HP Laptop Store

A full-stack e-commerce store for HP laptops, built end to end: product catalogue with filters, an animated 3D landing page, cart, secure Paystack checkout, order tracking, and a complete admin dashboard with image uploads.

> **Demo project.** It is not affiliated with or endorsed by HP Inc. HP names and product photos belong to their owners and are used here for portfolio purposes only. Payments run in **Paystack test mode**, so no real money moves.

**Live demo:** https://hp-laptop-store.vercel.app
**API health check:** https://hp-laptop-store.vercel.app/api/health

> The API runs on a free host that sleeps after a period of inactivity, so the **first load can take up to a minute**. After that it is fast.

## Screenshots

| Home (animated hero) | 3D laptop opening on scroll |
|---|---|
| ![Home](docs/screenshots/home.jpg) | ![3D scroll](docs/screenshots/scroll-3d.jpg) |

| Laptops with filters | Product details gallery |
|---|---|
| ![Products](docs/screenshots/products.jpg) | ![Product details](docs/screenshots/product-details.jpg) |

| Cart drawer | Checkout |
|---|---|
| ![Cart](docs/screenshots/cart.jpg) | ![Checkout](docs/screenshots/checkout.jpg) |

| Admin dashboard | Admin product form | Admin edith product | Admin orders form |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![Admin product form](docs/screenshots/admin-product-form.jpg) | ![Admin edith product1](docs/screenshots/admin-edith-product-1.jpg) |![Admin edith product2](docs/screenshots/admin-edith-product-2.jpg) | ![Admin orders form](docs/screenshots/admin-orders-form.jpg)

| Mobile |
|---|
| ![Mobile](docs/screenshots/mobile.jpg) |

## Features

**Storefront**
- Browse laptops with filters (series, price, RAM, storage), search, sorting and pagination. Filters live in the URL, so links are shareable.
- Animated landing page with a rotating showcase of featured laptops and a 3D laptop (Three.js) that opens as you scroll.
- Product pages with an image gallery: several photos play as a slideshow, thumbnails, arrows and touch swipe.
- Add to cart from the product card or the product page. The cart survives refreshes and opens in a slide-in drawer.
- Fully responsive and mobile first, with reduced-motion support.

**Checkout and orders**
- Delivery fee by Nigerian state, calculated on the server.
- Paystack payments with server-side verification. The server looks up prices itself, so the browser can never set its own price.
- Payment confirmation is idempotent (callback and webhook can both fire without double-reducing stock).
- Customers can see their order history, track progress, and retry unpaid orders.

**Admin dashboard** (separate layout, admin role only)
- Sales overview: revenue, orders to fulfil, 7-day chart, low-stock alerts.
- Order management: filter orders and mark them shipped or delivered.
- Product management: add, edit and delete laptops, upload and reorder multiple images (Cloudinary).

**Security**
- JWT authentication with bcrypt-hashed passwords and a pinned signing algorithm.
- Role-based access enforced on the server, not just hidden in the UI.
- Rate limiting (stricter on login, sign-up and order creation), request size limits, and rejection of NoSQL operator injection.
- Helmet security headers, strict CORS, startup environment checks, and a central error handler that never leaks stack traces.
- Admin image uploads are limited by type and size and are checked after the admin login, before any file is read.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Tailwind CSS, Motion (animations), Three.js with React Three Fiber |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Payments | Paystack |
| Images | Cloudinary |
| Hosting | Vercel (client), Render (server) |

## How a purchase works

1. The cart sends **only product IDs and quantities** plus a delivery address to the server.
2. The server loads the real prices from the database, adds the delivery fee, checks stock, and creates a pending order.
3. The server asks Paystack to start a payment and the customer is redirected to Paystack's checkout.
4. After paying, the customer returns to the site. The server asks Paystack whether the payment really succeeded **and for the right amount**, then marks the order paid and reduces stock.
5. A signed Paystack webhook provides a second, automatic confirmation in case the customer closes the tab.

## Getting started

### Prerequisites

- Node.js 20 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free [Paystack](https://paystack.com) account (test mode)
- A free [Cloudinary](https://cloudinary.com) account (only needed for admin image uploads)

### 1. Clone and install

```bash
git clone https://github.com/muibdul/hp-laptop-store.git
cd hp-laptop-store

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

Copy the examples and fill in your own values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**

| Variable | Description |
|---|---|
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string (generate with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`) |
| `JWT_EXPIRES_IN` | Optional, token lifetime (default `3d`) |
| `CLIENT_URL` | Frontend address, e.g. `http://localhost:5173` (comma-separate several) |
| `PAYSTACK_SECRET_KEY` | Paystack **test** secret key (`sk_test_...`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by `npm run admin` to create the admin account |

**`client/.env`**

| Variable | Description |
|---|---|
| `VITE_API_URL` | API address, e.g. `http://localhost:5000/api` |

### 3. Add starter data and an admin account

```bash
cd server
npm run seed     # loads the sample HP catalogue
npm run admin    # creates (or promotes) the admin user from ADMIN_EMAIL / ADMIN_PASSWORD
```

Seeding refuses to run on a database that already has products. Use `npm run seed -- --reset` to wipe and reload.

Product images are picked up automatically from `client/public/products/`. Name the first image `model-name.jpg` and extra angles `model-name-1.png`, `model-name-2.png`, and so on.

### 4. Run it

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Open http://localhost:5173. Log in with the admin credentials to reach `/admin`.

### Testing payments

Use Paystack's test mode and the test details from the official guide: https://paystack.com/docs/payments/test-payments/

## Project structure

```
hp-laptop-store/
├── client/
│   ├── public/products/        product photos
│   └── src/
│       ├── api/                axios instance (attaches the login token)
│       ├── components/         UI pieces, cart drawer, 3D scroll laptop, admin layout
│       ├── context/            auth and cart state
│       ├── hooks/              useAuth, useCart, usePageTitle
│       ├── pages/              storefront pages and pages/admin
│       └── utils/              formatting, errors, payment helper
└── server/
    ├── controllers/            auth, products, orders, admin, uploads, webhook
    ├── data/                   sample catalogue and delivery fees
    ├── middleware/             auth, rate limiters, sanitising, uploads
    ├── models/                 User, Product, Order
    ├── routes/
    ├── seed/                   seed and createAdmin scripts
    ├── utils/                  Paystack, Cloudinary, payment settlement, env checks
    └── index.js
```

## API overview

| Method and path | Access | Purpose |
|---|---|---|
| `GET /api/products` | Public | List with filters, search, sort and pagination |
| `GET /api/products/:slug` | Public | One product |
| `POST /api/auth/register`, `POST /api/auth/login` | Public | Create account, log in |
| `GET /api/auth/me` | Logged in | Current user |
| `POST /api/orders` | Logged in | Create an order (prices computed server-side) |
| `POST /api/orders/:id/pay` | Logged in | Start a Paystack payment |
| `GET /api/orders/verify/:reference` | Logged in | Confirm a payment after the redirect |
| `GET /api/orders/mine`, `GET /api/orders/:id` | Logged in | Order history and details |
| `POST /api/webhooks/paystack` | Paystack | Signed payment notification |
| `GET /api/admin/stats`, `GET /api/admin/orders` | Admin | Dashboard data and order list |
| `PATCH /api/admin/orders/:id/status` | Admin | Update fulfilment status |
| `POST /api/admin/upload` | Admin | Upload product images |
| `POST/PUT/DELETE /api/products` | Admin | Manage the catalogue |

## Ideas for next steps

- Customer reviews and ratings
- Email notifications for order updates
- Refund handling from the admin panel
- Wishlist and "compare laptops"
- Automated tests (API and end-to-end)

## License

Released under the MIT License. HP trademarks and product images remain the property of HP Inc.
