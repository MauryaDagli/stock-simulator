# TradeSim - Stock Trading Simulator

A secure full-stack web application designed for simulating stock trading with virtual money. Built using the **MERN** stack (MongoDB, Express.js, React.js, Node.js), this platform features modern UI design, real-time portfolio tracking, and comprehensive admin controls.

## Features

### User Features
* **Authentication**: Secure JWT-based login and registration with bcrypt password hashing.
* **Virtual Cash**: Starts every new user with a $100,000 virtual balance.
* **Dashboard**: Visual portfolio overview with net worth calculation and interactive aesthetic charts.
* **Stock Market**: Browse available stocks, view real-time prices, and execute buy/sell orders.
* **Portfolio**: Track current holdings alongside detailed profit/loss metrics.
* **Transaction History**: Comprehensive log of all executed trades.

### Admin Features
* **Role-based Access Control**: Exclusive access for accounts with the `admin` role.
* **Stock Management (CRUD)**: Easily add, edit, or delete tradable stocks directly from the Admin Panel.

---

## Tech Stack
* **Frontend**: React (Vite), React Router, Axios, Recharts (Charts), Lucide React (Icons), Custom CSS Glassmorphism 
* **Backend**: Node.js, Express.js, JWT, bcryptjs, CORS, dotenv
* **Database**: MongoDB (via Mongoose schemas)

---

## Installation & Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/stock-simulator.git
cd stock-simulator
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Configure environment variables:
Create a `.env` file in the `backend` directory with the following contents:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stock_simulator
JWT_SECRET=yoursecretkey123
```
Run the development server:
```bash
npm run dev
# OR
node server.js
```

### 3. Frontend Setup
Open a new terminal session.
```bash
cd frontend
npm install
npm run dev
```
The frontend should now be running at `http://localhost:5173`. Make sure the backend is running at `http://localhost:5000`.

---

## API Documentation

### Authentication Routes
* `POST /api/auth/register` - Register a new user
* `POST /api/auth/login` - Authenticate user & get JWT

### Stock Data Routes
* `GET /api/stocks` - Get all tradable stocks

### Protected Trade Routes (Requires JWT Bearer Token)
* `POST /api/trade/buy` - Execute a buy order
* `POST /api/trade/sell` - Execute a sell order

### Protected Portfolio Routes (Requires JWT Bearer Token)
* `GET /api/portfolio` - Get current user holdings
* `GET /api/portfolio/transactions` - Get user trade history

### Admin Routes (Requires Admin Role JWT)
* `POST /api/stocks` - Add new stock
* `PUT /api/stocks/:id` - Edit stock details
* `DELETE /api/stocks/:id` - Remove stock

---

## Deployment Guide

### 1. MongoDB Atlas
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Allow access from any IP (`0.0.0.0/0`) in the Network Access settings.
3. Get your connection string, replacing `<password>` with your database user password.

### 2. Deploy Backend (Render / Railway)
1. Push your code to GitHub.
2. Link your GitHub repo to a new Web Service on Render or Railway.
3. Set the Build Command to `cd backend && npm install`.
4. Set the Start Command to `cd backend && node server.js`.
5. Add Environment Variables (`MONGO_URI`, `JWT_SECRET`).
6. Deploy and copy your backend URL.

### 3. Deploy Frontend (Vercel / Netlify)
1. Open `frontend/src/services/api.js` and update the `baseURL` to your new deployed backend URL.
2. Connect your GitHub repo to Vercel.
3. Set the Framework Preset to `Vite`.
4. Set the Root Directory to `frontend` (if prompted, depending on how you structure mono-repos).
5. Deploy to get your live frontend URL.

---

> *Project authored for university simulation coursework.*
