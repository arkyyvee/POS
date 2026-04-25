# BeanPOS

BeanPOS is a modern cafe-focused Point of Sale system for small coffee shops, canteens, and neighborhood cafes. It includes admin login, menu item management with pictures, dine-in/takeout checkout, sales history, receipts, and PDF receipt downloads.

## Features

- Admin register and login with JWT authentication
- Cafe dashboard with sales, orders, menu item count, and low-stock alerts
- Menu item management for Coffee, Non-Coffee, Pastries, Meals, and Add-ons
- Add, edit, preview, replace, or remove item pictures
- POS checkout with cart quantity controls
- Dine-in and takeout order option
- Cash, GCash, and Card payment methods
- Receipt generation with print and PDF download
- Sales history with date filters
- Responsive sidebar layout for desktop, tablet, and mobile

## Tech Stack

- Frontend: React, Vite, React Router
- Styling: Tailwind CSS, Lucide icons
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT and bcrypt

## Install

From the project root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Or install everything with:

```bash
npm run install:all
```

## Environment Variables

Create or update `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/beanpos
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Create or update `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Run Locally

Start MongoDB first. If you use local MongoDB, make sure it is running on:

```text
mongodb://127.0.0.1:27017
```

Seed demo menu items and the demo admin:

```bash
npm run seed
```

Run the backend:

```bash
npm run server
```

Run the frontend in another terminal:

```bash
npm run client
```

View BeanPOS on your laptop:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:5000
```

Demo login after seeding:

```text
Email: admin@beanpos.local
Password: password123
```

## Project Structure

```text
beanpos/
  client/
    src/
      assets/
      components/
      context/
      pages/
      services/
      utils/
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    seed/
    utils/
    app.js
    server.js
  README.md
  package.json
```

## Manual GitHub Push

Do not run these until you are ready to publish your project:

```bash
git status
git add .
git commit -m "Update BeanPOS cafe POS system"
git branch -M main
git remote add origin <repository-url>
git push -u origin main
```

## Notes and Future Improvements

- Add cashier and manager roles
- Add barcode or QR scanning
- Add kitchen order tickets
- Add real file upload storage for production
- Add inventory reports and best-selling item charts
- Add automated tests
