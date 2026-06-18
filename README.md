# UAG Website - Full Featured Banking & CMA Platform

A complete Node/Express application with SQLite persistence, JWT authentication, banking operations, transaction history, and Minecraft CMA tool integration.

**Live on Vercel:** See [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for deployment instructions.

## Features

1. **User Authentication** - Register, login with JWT tokens, secure password hashing
2. **Company Management** - Create and manage multiple companies with user ownership
3. **Account Management** - Create accounts under companies with sub-accounts for money separation
4. **Banking Operations** - Deposits and withdrawals with full transaction logging
5. **Transaction History** - Track all banking activity with CSV export
6. **Plot Management** - View plots, assign ownership, get CMA valuations
7. **CMA Integration** - Auto-detects CMA tool from project or Downloads folder

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open browser to `http://localhost:3000`
   - First time: redirects to login/register
   - Login: use registered credentials
   - Dashboard: access all features

## Deploy to Vercel (24/7 Hosting)

One-click deployment:

```bash
npm i -g vercel
vercel
```

Or see full instructions in [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md)

Your app will be live at `https://your-project.vercel.app`

## API Endpoints

### Authentication (no token required)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Protected Routes (require Authorization header with JWT)

#### Companies
- `POST /api/companies` - Create company
- `GET /api/companies` - List user's companies
- `POST /api/companies/:companyId/accounts` - Create account
- `GET /api/companies/:companyId/accounts` - List company accounts

#### Accounts
- `GET /api/accounts/:accountId` - Get account details
- `POST /api/accounts/:accountId/subaccounts` - Create subaccount

#### Banking
- `POST /api/banking/deposit` - Deposit into account/subaccount
- `POST /api/banking/withdraw` - Withdraw from account/subaccount
- `GET /api/banking/:accountId/history` - Transaction history
- `GET /api/banking/:accountId/export-csv` - Export CSV

#### Plots
- `GET /api/plots` - List plots
- `POST /api/plots/value` - Get plot valuation (uses CMA if available)
- `POST /api/plots/assign` - Assign plot to owner

## Database

Uses SQLite3 with tables:
- `users` - User accounts
- `companies` - Company records
- `accounts` - Banking accounts
- `subaccounts` - Sub-accounts
- `transactions` - Transaction log
- `plots` - Plot data

## CMA Integration

The app includes `src/cma-adapter.js` which:
1. Tries to load CMA from project: `Minecraft-cma/src/cma`
2. Falls back to Downloads: `/Users/braedengarcia/Downloads/Minecraft-cma/src/cma`
3. Calls `estimate(plot)` on the CMA module
4. Falls back to placeholder valuation if CMA unavailable

To use the CMA tool:
- Copy folder to project root as `Minecraft-cma`, or
- Leave in Downloads and the server auto-detects it

## Frontend

- `public/login.html` - Authentication UI
- `public/dashboard.html` - Main application with:
  - Company/Account management
  - Deposit/Withdraw UI
  - Transaction history viewer
  - Plot valuation and ownership assignment
  - CSV export for transactions

## Environment

- `JWT_SECRET` - JWT signing key (defaults to dev key, set in production)
- `PORT` - Server port (defaults to 3000)

## Project Structure

```
/
├── server.js                 - Express app entry
├── package.json              - Dependencies
├── src/
│   ├── db.js                - SQLite initialization & helpers
│   ├── cma-adapter.js       - CMA tool integration
│   └── routes/
│       ├── auth.js          - JWT auth endpoints
│       ├── companies.js     - Company endpoints
│       ├── accounts.js      - Account endpoints
│       ├── banking.js       - Banking & transaction endpoints
│       └── plots.js         - Plot endpoints
├── public/
│   ├── index.html           - Entry point (redirects to login/dashboard)
│   ├── login.html           - Authentication page
│   ├── dashboard.html       - Main app
│   └── style.css            - Styling
└── data/
    └── app.db               - SQLite database (auto-created)
```
