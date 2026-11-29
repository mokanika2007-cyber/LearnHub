# LearnHub – Learning Management System (Project 3)

A simple, clean MERN stack Learning Management System built for **Project 3 (LearnHub)** from the MERN Stack Capstone specification.

## Tech Stack
- **Backend**: Node.js, Express, Mongoose, dotenv, bcrypt, jsonwebtoken, cors
- **Frontend**: React, react-router-dom, Fetch API, Context API (Vite)
- **Database**: MongoDB

## Folder Structure
```text
learnhub/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── seed.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/AuthContext.jsx
│       └── pages/
├── postman_collection.json
└── README.md
```

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` (already created locally for convenience; never commit `.env` to Git):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/learnhub
JWT_ACCESS_SECRET=learnhub_access_secret_change_me
JWT_REFRESH_SECRET=learnhub_refresh_secret_change_me
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_URL=http://localhost:5173
```

Seed sample data (Admin, Instructor, Student, and a sample course with lessons & quiz):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Demo Accounts (from `npm run seed`)
- **Admin**: `admin@learnhub.com` / `password123` (local demo only; do not use this default on a public deployment)
- **Instructor**: `instructor@learnhub.com` / `password123`
- **Student**: `student@learnhub.com` / `password123`

## Database Schema (ER Diagram)

```mermaid
erDiagram
    USER ||--o{ COURSE : creates
    USER ||--o{ ENROLLMENT : enrols
    USER ||--o{ ATTEMPT : submits
    COURSE ||--o{ LESSON : has
    COURSE ||--o{ ENROLLMENT : receives
    COURSE ||--|| QUIZ : contains
    QUIZ ||--o{ ATTEMPT : records
```

- **Embedded vs Referenced Modelling**:
  - `Course.modules` is **embedded** inside the `Course` document.
  - `Lesson` is a **referenced** collection pointing to `Course` (`course` ObjectId).
- **Indexes**:
  - `User`: unique index on `email`
  - `Course`: `{ status: 1, category: 1 }` and `{ instructor: 1 }`
  - `Lesson`: `{ course: 1, order: 1 }`
  - `Enrollment`: unique compound index `{ student: 1, course: 1 }`
  - `Attempt`: `{ course: 1, student: 1 }`

## API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` – Register user (`student`, `instructor`, or `admin`)
- `POST /api/auth/login` – Login and receive access + refresh JWT tokens
- `POST /api/auth/refresh` – Issue new access + refresh tokens
- `POST /api/auth/logout` – Clear refresh token (Protected)
- `GET /api/auth/me` – Get current logged-in user (Protected)

### Courses (`/api/courses`)
- `GET /api/courses` – List approved courses (`?search=&category=`)
- `GET /api/courses/:id` – Get course details, lessons, and quiz status
- `GET /api/courses/instructor/mine` – Get instructor's own courses (Instructor/Admin)
- `GET /api/courses/instructor/analytics` – Aggregation pipeline for enrolments & average quiz score (Instructor/Admin)
- `POST /api/courses` – Create a course (Instructor/Admin)
- `PUT /api/courses/:id` – Update a course (Owner/Admin)
- `DELETE /api/courses/:id` – Delete a course (Owner/Admin)

### Lessons (`/api/lessons`)
- `POST /api/lessons` – Add a lesson to a course (Instructor/Admin)
- `DELETE /api/lessons/:id` – Delete a lesson (Instructor/Admin)

### Enrollments (`/api/enrollments`)
- `POST /api/enrollments` – Enrol in an approved course (Student)
- `GET /api/enrollments/my` – Get student's enrolments & lesson progress (Student)
- `PATCH /api/enrollments/:courseId/lessons/:lessonId/toggle` – Mark/unmark lesson complete (Student)

### Quizzes (`/api/quizzes`)
- `POST /api/quizzes` – Create or update a course quiz (Instructor/Admin)
- `GET /api/quizzes/course/:courseId` – Fetch course quiz (Protected; hides answers for students)
- `POST /api/quizzes/:courseId/submit` – Submit & auto-grade quiz attempt (Student)
- `GET /api/quizzes/:courseId/attempts/my` – View student's quiz attempts (Student)

### Admin (`/api/admin`)
- `GET /api/admin/courses` – List all courses regardless of status (Admin)
- `PATCH /api/admin/courses/:id/status` – Approve or block a course (Admin)


## Production deployment (Netlify + Render + MongoDB Atlas)

### MongoDB Atlas
1. Create a MongoDB Atlas cluster and database user.
2. In Network Access, allow the Render service to connect (for a student demo, `0.0.0.0/0` is easiest but less restrictive; use stronger network controls for production).
3. Copy the Atlas connection string into Render as `MONGO_URI`. Replace the username, password and database name. URL-encode special characters in the password.

### Render backend
1. Create a new **Web Service** from this repository.
2. Set the Root Directory to `learnhub/backend`.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add environment variables: `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES=15m`, `JWT_REFRESH_EXPIRES=7d`, and `CLIENT_URL=https://learnhub-lms-z5gt.netlify.app`.
6. Use two different long random secrets for the JWT variables. Do not commit `.env`.

After deployment, open `https://YOUR-SERVICE.onrender.com/api/health`. It should return JSON confirming the API is running.

### Netlify API forwarding (no visual frontend redesign)
1. In `frontend/public/_redirects`, replace `YOUR-BACKEND-NAME` with your actual Render service name.
2. Build the frontend with `npm run build` from `learnhub/frontend`.
3. Deploy the generated `frontend/dist` folder to the existing Netlify site (or push the change to the connected GitHub repository and let Netlify rebuild).
4. The redirect forwards existing `/api/...` requests to Render, so the React pages do not need URL-by-URL changes.

### Important
- Do not upload `backend/.env` to GitHub.
- Do not run destructive database reset scripts on Atlas.
- The included seed script is now non-destructive. Demo passwords are only set when those demo users are first created; change them before using a public deployment.
- Public registration creates student or instructor accounts; admin accounts must be created manually by the project owner.
