# Project Definition: Stock Trading Simulator

## 1. Project Overview
The **Stock Trading Simulator** is a full-stack web application designed to provide users with a risk-free environment to learn and practice stock trading. Upon registration, users are granted $100,000 in virtual currency to build and manage a simulated investment portfolio based on real-time-like market mechanics.

## 2. Objectives
- Provide a responsive and intuitive user interface for trading stocks.
- Implement secure user authentication and data protection mechanisms.
- Deliver an Admin Panel for platform managers to regulate tradable assets.
- Maintain a reliable and scalable backend architecture using the MERN stack.

## 3. Technology Stack
- **Frontend**: React.js (Vite), React Router, Context API
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ORM)
- **Security**: JSON Web Tokens (JWT) for authentication, bcrypt.js for password hashing
- **Styling**: Custom CSS (Glassmorphism design), Lucide React (Icons)

## 4. Key Features
### Client Features:
- **User Authentication**: Secure Login/Registration with encrypted passwords.
- **Dashboard & Portfolio**: Visual representation of asset distribution, net worth tracking, and active holdings.
- **Market Page**: Browse available stocks and view current prices.
- **Trading Engine**: Execute Buy and Sell orders that dynamically update user balance and portfolio allocations.
- **Transaction History**: Detailed logs of past trading actions.

### Admin Features:
- **Role-Based Access**: Restricted views and capabilities for `admin` accounts.
- **Asset Management (CRUD)**: Create new stocks, Update existing stock prices/details, and Delete stocks from the platform.

## 5. Architecture Summary
The application follows a standard Client-Server architecture utilizing RESTful APIs:
- The React frontend communicates asynchronously with the Express server via Axios.
- The Node.js server handles business logic, validates trading constraints, and interfaces with the MongoDB database.
- Environment variables (`.env`) are strictly utilized to protect sensitive data like database connection strings and JWT secrets.
