# SpendWise — Personal Finance & Expense Analytics

SpendWise is a modern, full-stack personal finance and expense tracking web application built with **Next.js App Router (Next.js 15)**, **React 19**, and local JSON persistence. It provides secure user authentication, user-scoped transaction management, and interactive visual analytics—with zero external database setup required.

---

## About the Project

### Motivation
Managing day-to-day income and expenses shouldn't require complex spreadsheets or heavy third-party SaaS tools. **SpendWise** is designed as a fast, self-contained personal finance hub where individuals can record transactions in seconds, filter their ledger effortlessly, and immediately understand where their money goes through interactive visual charts.

### Tech Stack
| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15.5 (App Router, Server Components & Route Handlers) |
| **UI Library** | React 19 |
| **Typography** | `Plus Jakarta Sans` via `next/font/google` |
| **Visualizations** | Custom interactive SVG charts (Donut, Grouped Bar, Area/Line) |
| **Authentication** | Node.js `crypto` (`scryptSync` + `timingSafeEqual`, HMAC-SHA256 cookies) |
| **Persistence** | Atomic local JSON file storage (`data/users.json`, `data/transactions.json`) |

### Architecture & Security Model
- **Server-First Rendering**: Dashboard (`/`) and Analytics (`/analytics`) are dynamically rendered on the server, reading only the authenticated user's transactions.
- **Password Security**: User passwords are salted (16-byte random salt) and hashed using `crypto.scryptSync` with constant-time `crypto.timingSafeEqual` verification.
- **Signed Sessions**: Sessions are stored in HTTP-only, `SameSite=Lax` cookies (`spendwise_session`) signed with HMAC-SHA256 (`AUTH_SECRET` or auto-generated `data/.auth-secret`).
- **Atomic File Writes**: Both `lib/auth.js` and `lib/db.js` serialize mutations through an in-process promise queue and write via temporary `.tmp` file + `fs.rename` to prevent file corruption.
- **Strict Validation**: All transaction inputs (`title`, `type`, `category`, `amount`, `date`) and signup inputs (`name`, `email`, `password`) are validated on both client and server.

---

## Key Features

### 1. Authentication & User-Scoped Workspace
- **Sign Up & Sign In** (`/signup`, `/login`): Create an account with full name, email, and password, or sign in with existing credentials.
- **One-Click Demo Account**: Click **Try Demo Account** on the login page to explore a pre-populated multi-month workspace immediately.
- **Private Data Isolation**: Every user's transactions are strictly scoped to their own `userId` across Server Components and `/api/transactions` endpoints.

### 2. Financial Dashboard (`/`)
- **KPI Overview Cards**: Displays **Total Income**, **Total Expenses**, **Net Balance**, and **Savings Rate (%)** with `tabular-nums` Indian Rupee (`₹`) formatting.
- **Recent Transactions**: Shows the latest 5 entries with category badges, dates, and color-coded amounts.
- **Top Spending Categories**: Quick horizontal progress breakdown of top expense categories with a direct link to interactive charts.

### 3. Interactive Visual Analytics (`/analytics`)
- **Expense by Category (Donut Chart)**: Interactive SVG donut chart with hoverable slices and legend items showing category totals and percentage shares.
- **Monthly Income vs. Expense (Bar Chart)**: Side-by-side monthly comparison with hover inspection for Income, Expense, and Net Balance.
- **Net Cashflow Trend (Area Chart)**: Multi-month net savings trendline with gradient fill and per-month savings rate details.
- **Monthly Summary Ledger**: Tabular month-by-month breakdown with **Surplus** / **Deficit** status badges.

### 4. Transaction Management (`/transactions`, `/add`, `/transactions/[id]`)
- **Search & Multi-Filter**: Filter transactions in real time by keyword (title/category), transaction type (`Income` / `Expense`), and category.
- **Add & Edit Forms**: Segmented `Expense` / `Income` toggle, category selector (`Food`, `Travel`, `Shopping`, `Bills`, `Education`, `Health`, `Salary`, `Other`), validated `₹` amount input, and date picker.
- **Inline Actions**: Quick **Edit** link and **Delete** action with confirmation.

---

## Screenshots

### Sign In & Demo Access
![SpendWise Login](docs/screenshots/login.png)

### Dashboard Overview
![SpendWise Dashboard](docs/screenshots/dashboard.png)

### Interactive Visual Analytics
![SpendWise Visual Analytics](docs/screenshots/analytics.png)

### Transactions Ledger & Filters
![SpendWise Transactions](docs/screenshots/transactions.png)

### Add / Edit Transaction
![SpendWise Add Transaction](docs/screenshots/add-transaction.png)

---

## API Reference

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/signup` | No | Register a new user and set session cookie |
| `POST` | `/api/auth/login` | No | Authenticate user and set session cookie |
| `POST` | `/api/auth/demo` | No | Sign into the demo account with sample data |
| `POST` | `/api/auth/logout` | No | Clear the session cookie |
| `GET` | `/api/auth/me` | Yes | Return the currently authenticated user |
| `GET` | `/api/transactions` | Yes | List all transactions for the signed-in user |
| `POST` | `/api/transactions` | Yes | Create a new transaction |
| `GET` | `/api/transactions/[id]` | Yes | Fetch a single transaction by ID |
| `PUT` | `/api/transactions/[id]` | Yes | Update an existing transaction |
| `DELETE` | `/api/transactions/[id]` | Yes | Delete a transaction |

---

## Project Structure

- `app/layout.js` & `app/globals.css`: Shared layout, `Plus Jakarta Sans` typography, sticky header, and responsive fintech design system.
- `app/page.js`: Authenticated dashboard with KPIs, recent transactions, and top categories.
- `app/analytics/page.js` & `components/AnalyticsCharts.js`: Interactive SVG donut, bar, and cashflow trend charts plus monthly ledger.
- `app/transactions/page.js` & `components/TransactionList.js`: Searchable and filterable transaction table.
- `app/add/page.js`, `app/transactions/[id]/page.js` & `components/TransactionForm.js`: Create and edit transaction forms.
- `app/login/page.js`, `app/signup/page.js` & `components/AuthForm.js`: Authentication UI with demo workspace launcher.
- `app/api/auth/*`: `login`, `signup`, `logout`, `me`, and `demo` API route handlers.
- `app/api/transactions/*`: Authenticated `GET`, `POST`, `PUT`, and `DELETE` route handlers.
- `lib/auth.js` & `lib/db.js`: Password hashing, signed session cookies, validation, and atomic JSON file persistence (`data/users.json`, `data/transactions.json`).

---

## Getting Started (Windows)

1. Install **Node.js 20.9+** (LTS recommended).
2. Open a terminal in the `spendwise` folder (the directory containing `package.json`).
3. Install dependencies and start the development server:
   ```powershell
   npm install
   npm run dev
   ```
4. Open **http://localhost:3000** in your browser.
   - Sign in with your account, create a new account at `/signup`, or click **Try Demo Account** on `/login` to explore sample multi-month data.

---

## Future Enhancements
- Export transactions and monthly summaries to CSV / PDF
- Recurring monthly budgets & category spending alerts
- Multi-currency support
- Optional PostgreSQL / MongoDB adapter for cloud deployments
