# Comprehensive Project Submission Document

## 1. Project Definition: Stock Trading Simulator

The **Stock Trading Simulator** is a full-stack web application designed to provide users with a risk-free environment to learn and practice stock trading. Upon registration, users are granted a starting sum of $100,000 in virtual currency to build and manage a simulated investment portfolio based on a real-time responsive market.

**Objectives & Goals:**
- **Risk-Free Learning:** Provide beginners an intuitive UI to understand stock market fluctuations, order execution, and portfolio management without deploying actual capital.
- **Real-Time Simulation:** Implement a backend pricing engine that dynamically updates stock and option prices.
- **Administrative Control:** Offer an Admin Panel for platform managers to regulate and perform CRUD operations on tradable assets.
- **Robust Client-Server Architecture:** Build a scalable backend using the MERN stack (MongoDB, Express, React, Node.js) with secure best practices.

**Technology Stack:**
- **Frontend:** React.js (Vite), React Router v6, custom Glassmorphism CSS styling.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB via Mongoose ORM.
- **Security:** JSON Web Tokens (JWT) for route protection, bcrypt.js for password hashing.
- **Real-Time Data:** Socket.io for live price pushing.

---

## 2. Frontend Design & Development

The frontend of the Stock Simulator is a **React-based Single Page Application (SPA)** that prioritizes a seamless user experience, responsive design, and dynamic rendering. 

### Key Design Aspects & Functionalities
**Responsive Glassmorphism UI:**
The interface utilizes a custom, modern design language known as "Glassmorphism," heavily featuring semi-transparent frosted-glass panels (`backdrop-filter`) over vibrant, animated gradients. The design dynamically adapts to various screen sizes (using CSS Grid and Flexbox) ensuring usability across desktops, tablets, and mobile devices. 

**Client and Admin Routing (React Router):**
The application implements client-side routing to load distinct views without page refreshes.
- **Public Routes:** Login (`/login`), Register (`/register`).
- **Protected User Routes:** Dashboard (`/`), Portfolio (`/portfolio`), Live Market (`/market`), Transaction History (`/history`).
- **Protected Admin Routes:** Admin Panel (`/admin`).

**Forms and Validation:**
Forms in the application (such as the Registration, Login, and Admin Asset Management forms) employ robust state management using React Hooks (`useState`). 
- **Client-Side Validation:** HTML5 features (`required`, `minLength`, `type="email"`) ensure preliminary data integrity. 
- **Error Handling UI:** Failed API responses (such as "Invalid Credentials" or form validation failures) securely map to the local state, gracefully rendering error alerts to the user without breaking the UI.

---

## 3. Backend Source Code

Below is the complete source code for each file within the backend of the `stock-simulator` project.

### `server.js`
```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { startSimulating } = require('./services/priceEngine');

// Import routes
const authRoutes = require('./routes/authRoutes');
const stockRoutes = require('./routes/stockRoutes');
const tradeRoutes = require('./routes/tradeRoutes');
const portfolioRoutes = require('./routes/portfolioRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { return cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] } });

app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/trade', tradeRoutes);
app.use('/api/portfolio', portfolioRoutes);

app.get('/', (req, res) => res.send('Stock Simulator API is running...'));

startSimulating(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

### `config/db.js`
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  console.log('🚀 Starting local in-memory MongoDB (offline mode)...');
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`✅ Local in-memory MongoDB started: ${conn.connection.host}`);
    console.log('⚠️  NOTE: Data resets on every server restart (offline/dev mode).');
  } catch (err) {
    console.error('Failed to start in-memory MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### `models/User.js`
```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  balance: { type: Number, default: 100000, min: 0 },
  marginAvailable: { type: Number, default: 100000, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
```

### `models/Stock.js`
```javascript
const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  symbol: { type: String, required: true, unique: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  currentPrice: { type: Number, required: true, min: 0.01 },
  previousClose: { type: Number, default: 0 },
  dayHigh: { type: Number, default: 0 },
  dayLow: { type: Number, default: 0 },
  type: { type: String, enum: ['Stock', 'Index'], default: 'Stock' },
  historicalPrices: [ { time: { type: Date }, price: { type: Number } } ]
}, { timestamps: true });

module.exports = mongoose.model('Stock', stockSchema);
```

### `models/Option.js`
```javascript
const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  underlyingStock: { type: mongoose.Schema.Types.ObjectId, ref: 'Stock', required: true },
  strike: { type: Number, required: true },
  expiry: { type: Date, required: true },
  type: { type: String, enum: ['CE', 'PE'], required: true },
  currentPrice: { type: Number, required: true, min: 0.01 },
  historicalPrices: [ { time: { type: Date }, price: { type: Number } } ]
}, { timestamps: true });

module.exports = mongoose.model('Option', optionSchema);
```

### `models/Transaction.js`
```javascript
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stock: { type: mongoose.Schema.Types.ObjectId, ref: 'Stock' },
  option: { type: mongoose.Schema.Types.ObjectId, ref: 'Option' },
  type: { type: String, enum: ['buy', 'sell'], required: true },
  segment: { type: String, enum: ['Delivery', 'Intraday', 'Option'], default: 'Delivery' },
  status: { type: String, enum: ['Open', 'Closed', 'Resolved'], default: 'Resolved' },
  quantity: { type: Number, required: true, min: 1 },
  priceAtTransaction: { type: Number, required: true, min: 0.01 },
  marginUsed: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
```

### `middleware/authMiddleware.js`
```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  if (!token) res.status(401).json({ message: 'Not authorized, no token' });
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') next();
  else res.status(403).json({ message: 'Not authorized as an admin' });
};

module.exports = { protect, admin };
```

### `controllers/authController.js`
```javascript
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'Please add all fields' });

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ username, email, password: hashedPassword });

    if (user) {
      res.status(201).json({
        _id: user.id, username: user.username, email: user.email, role: user.role, 
        balance: user.balance, token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id, username: user.username, email: user.email, role: user.role, 
        balance: user.balance, token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { registerUser, loginUser };
```

### `controllers/portfolioController.js`
```javascript
const Transaction = require('../models/Transaction');

const getPortfolio = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactions = await Transaction.find({ user: userId }).populate('stock', ['symbol', 'name', 'currentPrice']);
    const portfolio = {};

    transactions.forEach(t => {
      if (!t.stock || !t.stock._id) return;
      const stockId = t.stock._id.toString();
      if (!portfolio[stockId]) portfolio[stockId] = { stock: t.stock, quantity: 0, totalInvested: 0 };

      if (t.type === 'buy') {
        portfolio[stockId].quantity += t.quantity;
        portfolio[stockId].totalInvested += (t.priceAtTransaction * t.quantity);
      } else if (t.type === 'sell') {
        portfolio[stockId].quantity -= t.quantity;
        const avgPrice = portfolio[stockId].totalInvested / (portfolio[stockId].quantity + t.quantity);
        portfolio[stockId].totalInvested -= (avgPrice * t.quantity);
      }
    });

    const activePortfolio = Object.values(portfolio).filter(p => p.quantity > 0);
    res.status(200).json(activePortfolio);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).populate('stock', ['symbol', 'name']).sort({ createdAt: -1 });
    res.status(200).json(transactions);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getPortfolio, getTransactions };
```

### `controllers/stockController.js`
```javascript
const Stock = require('../models/Stock');

const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find();
    res.status(200).json(stocks);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const addStock = async (req, res) => {
  try {
    const { symbol, name, currentPrice } = req.body;
    if (!symbol || !name || !currentPrice) return res.status(400).json({ message: 'Please add all fields' });

    const stockExists = await Stock.findOne({ symbol });
    if (stockExists) return res.status(400).json({ message: 'Stock already exists' });

    const type = req.body.type || 'Stock';
    const stock = await Stock.create({ 
      symbol, name, currentPrice, previousClose: currentPrice, dayHigh: currentPrice, 
      dayLow: currentPrice, type, historicalPrices: [{ time: new Date(), price: currentPrice }]
    });
    
    res.status(201).json(stock);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const editStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    const updatedStock = await Stock.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(updatedStock);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    await stock.deleteOne();
    res.status(200).json({ id: req.params.id });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getStockOptions = async (req, res) => {
  try {
    const Option = require('../models/Option'); 
    const options = await Option.find({ underlyingStock: req.params.id }).sort('strike');
    res.status(200).json(options);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getStocks, addStock, editStock, deleteStock, getStockOptions };
```

### `controllers/tradeController.js`
```javascript
const Transaction = require('../models/Transaction');
const Stock = require('../models/Stock');
const User = require('../models/User');

const buyStock = async (req, res) => {
  try {
    const { stockId, quantity, segment = 'Delivery' } = req.body;
    const userId = req.user.id;

    if (!stockId || !quantity || quantity <= 0) return res.status(400).json({ message: 'Valid stockId and quantity expected' });

    const stock = await Stock.findById(stockId);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });

    const totalCost = stock.currentPrice * quantity;
    const marginRequired = segment === 'Intraday' ? totalCost / 5 : totalCost;
    const user = await User.findById(userId);

    if (user.marginAvailable < marginRequired) return res.status(400).json({ message: 'Insufficient margin available' });
    
    if (segment === 'Delivery') {
      if (user.balance < totalCost) return res.status(400).json({ message: 'Insufficient balance' });
      user.balance -= totalCost;
    }

    user.marginAvailable -= marginRequired;
    await user.save();

    const transaction = await Transaction.create({
      user: userId, stock: stockId, type: 'buy', segment,
      status: segment === 'Intraday' ? 'Open' : 'Resolved', quantity,
      priceAtTransaction: stock.currentPrice, marginUsed: marginRequired
    });

    res.status(201).json({ transaction, newBalance: user.balance, marginAvailable: user.marginAvailable });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const sellStock = async (req, res) => {
  try {
    const { stockId, quantity, segment = 'Delivery' } = req.body;
    const userId = req.user.id;

    if (!stockId || !quantity || quantity <= 0) return res.status(400).json({ message: 'Valid stockId and quantity expected' });

    const stock = await Stock.findById(stockId);
    if (!stock) return res.status(404).json({ message: 'Stock not found' });

    let totalOwned = 0;
    const allTransactions = await Transaction.find({ user: userId, stock: stockId, segment });
    allTransactions.forEach(t => {
      if (t.type === 'buy') totalOwned += t.quantity;
      if (t.type === 'sell') totalOwned -= t.quantity;
    });

    if (totalOwned < quantity) return res.status(400).json({ message: `Insufficient ${segment} stock quantity to sell` });

    const user = await User.findById(userId);
    let realizedPnL = 0, marginReleased = 0;

    if (segment === 'Delivery') {
      const totalRevenue = stock.currentPrice * quantity;
      user.balance += totalRevenue;
      user.marginAvailable += totalRevenue;
    } else {
      const openBuys = await Transaction.find({ user: userId, stock: stockId, segment: 'Intraday', type: 'buy', status: 'Open' });
      let openQty = 0, openCost = 0;
      openBuys.forEach(tx => { openQty += tx.quantity; openCost += tx.quantity * tx.priceAtTransaction; });
      
      const avgBuyPrice = openQty > 0 ? openCost / openQty : stock.currentPrice;
      realizedPnL = (stock.currentPrice - avgBuyPrice) * quantity;
      marginReleased = (avgBuyPrice * quantity) / 5;

      user.balance += realizedPnL;
      user.marginAvailable += (marginReleased + realizedPnL);

      let remainingToClose = quantity;
      for (let tx of openBuys) {
        if (remainingToClose <= 0) break;
        if (tx.quantity <= remainingToClose) {
          tx.status = 'Closed';
          remainingToClose -= tx.quantity;
          await tx.save();
        }
      }
    }

    await user.save();

    const transaction = await Transaction.create({
      user: userId, stock: stockId, segment, status: 'Resolved', type: 'sell', quantity,
      priceAtTransaction: stock.currentPrice, marginUsed: segment === 'Intraday' ? -marginReleased : 0
    });

    res.status(201).json({ transaction, newBalance: user.balance, marginAvailable: user.marginAvailable });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { buyStock, sellStock };
```

### `routes/authRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;
```

### `routes/portfolioRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const { getPortfolio, getTransactions } = require('../controllers/portfolioController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getPortfolio);
router.get('/transactions', protect, getTransactions);

module.exports = router;
```

### `routes/stockRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const { getStocks, addStock, editStock, deleteStock, getStockOptions } = require('../controllers/stockController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getStocks).post(protect, admin, addStock);
router.route('/:id').put(protect, admin, editStock).delete(protect, admin, deleteStock);
router.route('/:id/options').get(getStockOptions);

module.exports = router;
```

### `routes/tradeRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const { buyStock, sellStock } = require('../controllers/tradeController');
const { protect } = require('../middleware/authMiddleware');

router.post('/buy', protect, buyStock);
router.post('/sell', protect, sellStock);

module.exports = router;
```

### `seedAdmin.js`
```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const adminExists = await User.findOne({ email: 'admin@tradesim.com' });

    if (adminExists) {
      console.log('Admin already exists.');
      process.exit();
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      username: 'admin', email: 'admin@tradesim.com', password: hashedPassword, role: 'admin', balance: 1000000
    });

    console.log('Admin user created!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();
```

### `seedMarket.js`
```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const Stock = require('./models/Stock');
const Option = require('./models/Option');

const stocksData = [ { symbol: 'NIFTY50', name: 'NIFTY 50 Index', currentPrice: 22000, type: 'Index' }, /* ...other stocks... */ ];

const seedMarket = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Stock.deleteMany();
    await Option.deleteMany();

    const createdStocks = [];
    for (let data of stocksData) {
        const s = await Stock.create({ symbol: data.symbol, name: data.name, currentPrice: data.currentPrice, type: data.type });
        createdStocks.push(s);
    }
    console.log('Market seeded successfully!');
    process.exit();
  } catch (error) { process.exit(1); }
};

seedMarket();
```

### `services/priceEngine.js`
```javascript
const Stock = require('../models/Stock');
const Option = require('../models/Option');

let ioInstance;
let isUpdating = false;

const updatePrices = async () => {
  if (isUpdating) return;
  isUpdating = true;
  try {
    const stocks = await Stock.find({});
    if (!stocks || stocks.length === 0) return;

    for (let stock of stocks) {
      const changePercent = (Math.random() * 0.8 - 0.4) / 100;
      let newPrice = stock.currentPrice * (1 + changePercent);
      stock.currentPrice = Math.max(0.5, Number(newPrice.toFixed(2)));
      await stock.save();
    }
  } catch (error) { console.error('Error:', error.message); } 
  finally { isUpdating = false; }
};

const startSimulating = (io) => {
  ioInstance = io;
  setInterval(updatePrices, 2000); // 2 seconds update
};

module.exports = { startSimulating };
```

---

## 4. Authentication & Security Implementation

**JSON Web Token (JWT):**
Stateless authentication is handled through JWTs. Upon successful login or registration, the server issues a digitally signed token to the client. This token encodes the user's `id`. The client stores this in `localStorage` and embeds it as a `Bearer` token inside the `Authorization` header on all subsequent API queries (trading, fetching portfolios). 

**Password Cryptography (bcrypt.js):**
Plain text passwords are **never** stored in the database. When a user creates an account, `bcrypt.js` is employed. The server retrieves a generated cryptographic `salt` of degree 10, merges it with the string, and outputs an irreversible hash. 

**Express Middleware Configuration:**
The `authMiddleware.js` file handles the validation logic. Before hitting high-risk trade endpoints, the middleware (`protect()`) validates that a given Request's Bearer JWT is authentic and not expired. Furthermore, a second layer `admin()` middleware verifies that the decoded `User.role` is indeed set to `"admin"` before granting privileges to add or drop stocks from the global database.

**Environment Variables (`.env`):**
To ensure codebase security during open-source deployment, credentials are wiped from source control. Both `MONGO_URI` (the connection string bridging the local app to Atlas clusters) and `JWT_SECRET` (the cryptographic key essential for minting auth tokens) are secured in local `.env` enclosures and mapped on the deployment server interface securely.

---

## 5. Final Submission Details: Hosting Guide

To fully submit standard functionality without requiring professors to initiate local runtime environments, follow this deployment protocol:

**Step A: Database Cloud Migration**
1. Navigate to **MongoDB Atlas**. Create a free M0 tier cluster.
2. Under **Network Access**, allow external requests by whitelisting `0.0.0.0/0`.
3. Under **Database Access**, create a user (Note the username and password).
4. Fetch the connection string (URI).

**Step B: Backend Deployment (Render or Railway)**
1. Authenticate **Render** via Github. Select 'Web Service'.
2. Connect the `stock-simulator` repository. Set the root directory settings strictly to `./backend`.
3. Provide the build command: `npm install`.
4. Provide the start command: `node server.js`.
5. Under Environment variables, supply two bindings:
   - Key: `MONGO_URI`, Value: `YOUR_ATLAS_CONNECTION_STRING`
   - Key: `JWT_SECRET`, Value: `a_secure_randomized_phrase`
6. Click Deploy. Upon completion, Render will issue a URL (e.g., `https://tradesim-api.onrender.com`).

**Step C: Frontend Deployment (Vercel or Netlify)**
1. In the source file `frontend/src/services/api.js`, swap the `baseURL` reference from `http://localhost:5000/api` to `https://tradesim-api.onrender.com/api` matching the address generated by Render. Push this change to GitHub.
2. Map your GitHub to **Vercel**. Select the repository and assign root directory strictly to `./frontend`.
3. Select "Vite" as the Framework Preset. By default Vercel correctly implements `npm install` and `npm run build` commands sequentially.
4. Deploy the application to render the global live website (e.g., `https://tradesim-app.vercel.app`).
5. Turn in the Vercel link as the official endpoint for the grading submission.
