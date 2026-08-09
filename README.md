# ProjectPulse

A collaborative project management platform for developer teams, with built-in productivity analytics — built end-to-end from database schema to deployment.

**[Live Demo](https://project-pulse-seven-kohl.vercel.app)** · **[API](https://projectpulse-d3fe.onrender.com)**

> ⚠️ The backend is hosted on Render's free tier, which spins down after periods of inactivity. The first request may take 30–50 seconds to respond while it wakes up — subsequent requests are fast.

---

## Overview

ProjectPulse is a full-stack MERN application that goes beyond a basic task tracker. It combines project/task management with **role-based access control** and a **real-time analytics dashboard** — completion rates, productivity trends, and team contribution are all computed live from actual task data via MongoDB's aggregation pipeline, not manually entered.

Built solo, end-to-end: architecture, database design, REST API, authentication, and a custom UI system.

---

## Demo Access

Sign up with your own email, or use **Sign in with Google** (limited to whitelisted test accounts while the OAuth app is in Google's testing mode).


---

## Features

- **Authentication** — JWT-based auth with bcrypt password hashing, plus Google OAuth 2.0 via Google Identity Services
- **Projects** — create, edit, delete projects; invite/remove members; public/private visibility
- **Role-based access control** — Owner vs Member permissions enforced by Express middleware at the API layer, not just hidden in the UI
- **Tasks** — full CRUD with status (Todo / In Progress / Completed), priority, due dates, labels, and assignment
- **Comments** — threaded discussion per task
- **Analytics dashboard** — per-project metrics computed live via MongoDB aggregation pipelines:
  - Completion rate, productivity score, active days, weekly growth
  - Weekly and monthly activity charts (Recharts)
  - Team contribution breakdown
  - Recent activity feed (merged from task completions + comments)
- **Custom design system** — built from scratch (no component library), with a consistent typography, color, and spacing system across every page

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS v4, Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Atlas), Mongoose |
| Auth | JWT, bcryptjs, Google OAuth 2.0 (Identity Services) |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## Architecture

```mermaid
graph LR
    A[React Client<br/>Vercel] -- HTTPS / JWT --> B[Express API<br/>Render]
    B -- Mongoose ODM --> C[(MongoDB Atlas)]
    A -. Google Identity Services .-> D[Google OAuth]
    D -. ID Token .-> B
```

The frontend and backend are fully decoupled — separate deployments, communicating over a REST API secured with stateless JWT authentication (no server-side sessions).

---


## Project Structure

```
projectpulse/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── api/             # Axios calls per resource
│       ├── components/      # Reusable UI (Navbar, TaskBoard, modals, ui/)
│       ├── context/          # AuthContext (global auth state)
│       ├── pages/             # Route-level pages
│       └── routes/            # ProtectedRoute wrapper
│
└── server/                 # Express backend
    ├── config/               # MongoDB connection
    ├── controllers/          # Business logic
    ├── middleware/           # Auth, RBAC, error handling
    ├── models/                # Mongoose schemas
    ├── routes/                # Express route definitions
    └── utils/                 # asyncHandler, JWT generation
```

Follows an MVC-style structure with no business logic inside route files.

---

## API Overview

| Resource | Endpoints |
|---|---|
| Auth | `POST /api/auth/signup`, `/login`, `/google`, `GET /api/auth/me` |
| Projects | `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id`, `POST/DELETE /api/projects/:id/members` |
| Tasks | `GET/POST /api/projects/:id/tasks`, `GET/PUT/DELETE /api/tasks/:id` |
| Comments | `GET/POST /api/tasks/:id/comments`, `DELETE /api/comments/:commentId` |
| Analytics | `GET /api/projects/:id/analytics` |

All routes except signup/login/google are protected by JWT middleware; project/task/comment mutations are additionally gated by role-based middleware (`isProjectOwner`, `isProjectMember`).

---

## Running Locally

**Prerequisites:** Node.js, a MongoDB Atlas connection string, a Google OAuth Client ID.

```bash
# Clone the repo
git clone https://github.com/Nishita-Gupta/ProjectPulse.git
cd ProjectPulse

# Backend
cd server
npm install
# create a .env file — see below
npm run dev

# Frontend (in a separate terminal)
cd client
npm install
# create a .env file — see below
npm run dev
```

**`server/.env`**
```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**`client/.env`**
```
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

---

## Possible Future Improvements

- Email verification for local signups
- Invite-by-email for users who haven't signed up yet (currently requires an existing account)
- WebSocket-based real-time updates for task boards
- Global (cross-project) analytics dashboard
- Drag-and-drop task board reordering

---

## Author

**Nishita Gupta**
[GitHub](https://github.com/Nishita-Gupta) · [LinkedIn](#)

Built as a full-stack portfolio project to demonstrate REST API design, MongoDB data modeling, authentication (JWT + OAuth), role-based authorization, and aggregation-pipeline-driven analytics.
