# Corporate Performance Evaluation System

A secure, modern, full-stack application designed to streamline employee performance appraisal. It provides managers with interface tools to evaluate employees across core metrics and offers employees a comprehensive dashboard to track their score breakdowns, manager feedback, and historical performance cards.

The repository follows a clean, decoupled architecture dividing the codebase into `/backend` and `/frontend` directories.

---

## Core Features

* **Role-Based Access Control (RBAC)**: Custom route guards partition user roles. Managers manage assessments, and employees view score summaries, ensuring strict system boundaries.
* **Multi-Metric Performance Appraisal**: Tracks and grades employees on three core pillars:
  * **Technical Skills** (Technical code accuracy and design patterns)
  * **Communication** (Clarifying concepts and collaborating)
  * **Punctuality** (Time management and scheduling targets)
* **Automated Score Calculations**: Computes cumulative appraisal scores automatically on the backend using Mongoose hooks before saving documents.
* **Instant Form Validations**: Ensures managers submit valid metrics (scores restricted from 0 to 10) with descriptive feedback, with live error markers and disabled buttons on invalid states.
* **Session Persistence**: Implements JWT-based stateless authentication, preserving user login states securely across browser reloads via `localStorage`.

---

## Tech Stack

### Backend
* **Runtime**: Node.js (v18+)
* **Framework**: Express.js
* **Database**: MongoDB (Object Data Modeling via Mongoose)
* **Authentication**: JSON Web Tokens (JWT) & Password Hashing (bcryptjs)
* **Development**: Nodemon & dotenv

### Frontend
* **Build tool**: Vite (React.js)
* **Styling**: Tailwind CSS v3.4 (with PostCSS & Autoprefixer)
* **Routing**: React Router DOM v6
* **State Management**: Context API

---

## Project Architecture & Folder Structure

```
sovoka-assignment/
├── backend/                  # BACKEND APPLICATION
│   ├── config/               # database.js connection configuration
│   ├── controllers/          # authController.js, evalController.js
│   ├── middleware/           # authMiddleware.js, errorMiddleware.js
│   ├── models/               # User.js, Evaluation.js
│   ├── routes/               # authRoutes.js, evalRoutes.js, managerRoutes.js, employeeRoutes.js
│   ├── .env                  # Environment config
│   ├── .env.example          # Environment template
│   ├── package.json          # Backend dependencies
│   ├── seed.js               # Database seeding script
│   └── server.js             # Express app entry point
│
├── frontend/                 # FRONTEND APPLICATION
│   ├── src/
│   │   ├── components/       # ProtectedRoutes.jsx route guard wrapper
│   │   ├── context/          # AuthContext.jsx session provider
│   │   ├── pages/            # Login.jsx, ManagerDashboard.jsx, EmployeeDashboard.jsx
│   │   ├── App.jsx           # App routing setup
│   │   └── main.jsx          # React mounting file
│   ├── package.json          # Frontend dependencies
│   ├── tailwind.config.js    # Tailwind configuration
│   ├── postcss.config.js     # PostCSS configuration
│   └── vite.config.js        # Port (3000) and backend proxy configuration
│
└── README.md                 # Project documentation root
```

---

## Installation & Setup Guide

### Prerequisites
* **Node.js** (v18.0.0 or higher)
* **MongoDB** server running locally on standard port `27017`

### Step 1: Backend Configuration & Seeding
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install the backend package dependencies:
   ```bash
   npm install
   ```
3. Set up the local environment file:
   ```bash
   cp .env.example .env
   ```
4. Run the standalone seed script to clear the database and inject test credentials:
   ```bash
   npm run seed
   ```
5. Start the backend Express server:
   ```bash
   npm run dev
   ```
   *The server will boot in development mode on port `5001`.*

### Step 2: Frontend Configuration & Start
1. Open a new terminal tab and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Boot up the Vite dev server:
   ```bash
   npm run dev
   ```
   *Vite will start the client on port `3000`. You can access the application at `http://localhost:3000`.*

---

## Dummy Login Credentials (Seeded)

The database seeding script populates these accounts to make validation easy for reviewers:

| User Name | Email Address | Password | Role | Description / Status |
| :--- | :--- | :--- | :--- | :--- |
| **Manager Alice** | `manager1@example.com` | `password123` | `manager` | Primary Evaluator (Pre-appraised Charlie and Emma) |
| **Manager Bob** | `manager2@example.com` | `password123` | `manager` | Evaluator (Pre-appraised David and Charlie) |
| **Employee Charlie** | `employee1@example.com` | `password123` | `employee` | Appraised (Holds 2 evaluations, fits history view) |
| **Employee David** | `employee2@example.com` | `password123` | `employee` | Appraised (Holds 1 evaluation) |
| **Employee Emma** | `employee3@example.com` | `password123` | `employee` | Appraised (Holds 1 evaluation) |
| **Employee Fiona** | `employee4@example.com` | `password123` | `employee` | Pending (Needs evaluation by a manager) |
| **Employee George** | `employee5@example.com` | `password123` | `employee` | Pending (Needs evaluation by a manager) |

---

## API Endpoints Table

| HTTP Method | Route Endpoint | Role Allowed | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns JWT + user details. |
| `POST` | `/api/auth/register` | Public | Registers a new user and returns JWT + profile details. |
| `GET` | `/api/auth/me` | Private | Returns details of the currently logged-in user. |
| `GET` | `/api/managers/employees` | Private (`manager`) | Fetches all registered users who have the role of `employee`. |
| `POST` | `/api/evaluations/submit` | Private (`manager`) | Submits or edits an employee performance evaluation. |
| `GET` | `/api/evaluations` | Private (`manager`/`employee`) | Lists appraisals. Managers see all; employees see their own. |
| `GET` | `/api/employees/my-performance` | Private (`employee`) | Returns all performance scores logged for the authenticated employee. |
| `GET` | `/api/evaluations/:id` | Private (`manager`/`employee`) | Returns a single appraisal sheet by ID (with employee lock check). |

---

## Troubleshooting

### Port Already In Use (`EADDRINUSE`)
If you run into an error stating that port `5001` or `3000` is already in use, it means an existing server background process is still active. 

You can instantly terminate the blocking process using the `kill-port` utility:
```bash
# Terminate process blocking the backend port (5001)
npx kill-port 5001

# Terminate process blocking the frontend port (3000)
npx kill-port 3000
```
Once run, start the servers again using `npm run dev`.
