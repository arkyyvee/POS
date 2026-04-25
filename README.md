# CornerTill POS System

CornerTill is a complete full-stack Point of Sale system for a small cafe, canteen, convenience store, or retail shop. It includes authentication, inventory management, checkout, receipts, sales history, dashboard analytics, seed data, and a polished responsive admin interface.

## Features

- JWT login and registration
- Password hashing with bcrypt
- Protected dashboard routes
- Sales, product, order, and low-stock dashboard cards
- Product CRUD with SKU duplicate checks
- Searchable product catalog
- Low-stock indicators and alerts
- POS checkout cart with quantity controls
- Subtotal, discount, tax, total, payment method, amount paid, and change calculation
- Stock reduction after successful sale
- Sales history with date filtering
- Receipt detail page with print support
- Loading states, empty states, modals, tables, cards, and mobile sidebar navigation
- Seed script with demo admin and sample products

## Tech Stack

- Frontend: React, Vite, React Router
- Styling: Tailwind CSS, Lucide React icons
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT and bcrypt
- API: RESTful JSON API

## Folder Structure

```text
pos-system/
  README.md
  package.json
  .gitignore
  server/
    .env
    .env.example
    package.json
    src/
      app.js
      server.js
      config/db.js
      middleware/
      models/
      controllers/
      routes/
      seed/seedProducts.js
  client/
    .env
    .env.example
    package.json
    index.html
    vite.config.js
    tailwind.config.js
    postcss.config.js
    src/
      api/
      components/
      context/
      pages/
      utils/
```

## Prerequisites

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Installation

Install all dependencies from the project root:

```bash
npm run install:all
```

If you want the root `npm run dev` command, also install the root dependency:

```bash
npm install
```

## Environment Variables

Backend: `server/.env`

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pos_system
JWT_SECRET=local_development_secret_change_before_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Frontend: `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## Seed Demo Data

Make sure MongoDB is running, then run:

```bash
npm run seed
```

Demo admin login:

```text
Email: admin@pos.local
Password: password123
```

## Run Locally

From the project root, run both apps:

```bash
npm run dev
```

Or run them separately:

```bash
npm run server
npm run client
```

Frontend URL:

```text
http://localhost:5173
```

Backend URL:

```text
http://localhost:5000
```

## API Endpoints Overview

Authentication:

- `POST /api/auth/register` - create admin account
- `POST /api/auth/login` - login and receive JWT
- `GET /api/auth/me` - get logged-in profile

Products:

- `GET /api/products` - list products
- `POST /api/products` - create product
- `PUT /api/products/:id` - update product
- `DELETE /api/products/:id` - soft delete product

Sales:

- `GET /api/sales` - list sales, supports `from` and `to` query params
- `POST /api/sales` - checkout and create sale
- `GET /api/sales/:id` - view transaction details

Dashboard:

- `GET /api/dashboard/stats` - totals, low stock items, recent transactions, sales trend

Protected endpoints require:

```text
Authorization: Bearer <token>
```

## Screenshots

Add screenshots here after running the app:

- Login screen
- Dashboard
- Product management
- POS checkout
- Receipt
- Sales history

## Future Improvements

- Role-based permissions for cashiers and managers
- Barcode scanner support
- Receipt PDF export
- Product images
- Void/refund workflow
- Offline-first checkout queue
- Unit and integration tests
- Deployment guide for Render, Railway, or Vercel
