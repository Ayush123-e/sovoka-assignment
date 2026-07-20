# Student Performance Evaluation System

A secure, modern, full-stack application designed to streamline student performance appraisal. It provides instructors with interface tools to grade students across core metrics and offers students a comprehensive dashboard to track their score breakdowns, instructor feedback, and historical performance cards.

The repository follows a clean, decoupled architecture dividing the codebase into `/backend` and `/frontend` directories.

---

## Core Features

* **Role-Based Access Control (RBAC)**: Custom route guards partition user roles. Teachers manage assessments, and students view score summaries, ensuring strict system boundaries.
* **Multi-Metric Performance Appraisal**: Tracks and grades students on three core pillars:
  * **Technical Skills** (Technical code accuracy and design patterns)
  * **Communication** (Clarifying concepts and collaborating)
  * **Punctuality** (Time management and scheduling targets)
* **Automated Score Calculations**: Computes cumulative GPA scores automatically on the backend using Mongoose hooks before saving documents.
* **Instant Form Validations**: Ensures instructors submit valid metrics (scores restricted from 0 to 10) with descriptive feedbacks, with live error markers and disabled buttons on invalid states.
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
│   ├── routes/               # authRoutes.js, evalRoutes.js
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
│   │   ├── pages/            # Login.jsx, TeacherDashboard.jsx, StudentDashboard.jsx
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
   npm start
   ```
   *The server will boot in development mode on port `5001`.*

### Step 2: Frontend Configuration & Startup
1. Open a new terminal window and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Boot the Vite React development server:
   ```bash
   npm run dev
   ```
   *The client will start on port `3000`. Navigate to `http://localhost:3000` to test the application.*

---

## Dummy Credentials for Testing

Run `npm run seed` inside `/backend` to reset the database and create the following credentials (all passwords are set to `password123`):

| Name | Email Address | Password | Role | Description / Status |
| :--- | :--- | :--- | :--- | :--- |
| **Teacher Alice** | `teacher1@example.com` | `password123` | `teacher` | Instructor (Pre-evaluated Student Charlie & Emma) |
| **Teacher Bob** | `teacher2@example.com` | `password123` | `teacher` | Instructor (Pre-evaluated Student David) |
| **Student Charlie** | `student1@example.com` | `password123` | `student` | Evaluated (Holds 2 evaluations, fits history view) |
| **Student David** | `student2@example.com` | `password123` | `student` | Evaluated (Holds 1 evaluation) |
| **Student Emma** | `student3@example.com` | `password123` | `student` | Evaluated (Holds 1 evaluation) |
| **Student Fiona** | `student4@example.com` | `password123` | `student` | Pending (Needs evaluation by a teacher) |
| **Student George** | `student5@example.com` | `password123` | `student` | Pending (Needs evaluation by a teacher) |

---

## API Endpoints Table

| HTTP Method | Route Endpoint | Role Allowed | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns JWT + user details. |
| `POST` | `/api/auth/register` | Public | Registers a new user and returns JWT + profile details. |
| `GET` | `/api/auth/me` | Private | Returns details of the currently logged-in user. |
| `GET` | `/api/evaluations/students` | Private (`teacher`) | Fetches all registered users who have the role of `student`. |
| `POST` | `/api/evaluations/submit` | Private (`teacher`) | Submits or edits a student evaluation (validates metrics between 0 and 10). |
| `GET` | `/api/evaluations` | Private (`teacher`/`student`) | Lists evaluations. Teachers see all; students see their own. |
| `GET` | `/api/evaluations/my-score` | Private (`student`) | Returns all performance scores logged for the authenticated student. |
| `GET` | `/api/evaluations/:id` | Private (`teacher`/`student`) | Returns a single evaluation sheet by ID (with student lock check). |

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

