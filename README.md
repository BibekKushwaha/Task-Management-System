# Task Management System

A full-stack task management application built with **Next.js** (frontend) and **Node.js/Express** (backend), featuring JWT authentication with refresh tokens.

## 🚀 Features

### Backend API
- ✅ **Authentication**: Login, Register, Logout with JWT
- ✅ **Access Token**: Short-lived (15 min) for secure API access
- ✅ **Refresh Token**: Long-lived (7 days) for session persistence
- ✅ **Password Hashing**: bcrypt with salt rounds
- ✅ **Task CRUD**: Create, Read, Update, Delete tasks
- ✅ **Task Toggle**: Toggle between PENDING/COMPLETED status
- ✅ **Pagination**: Load tasks in batches
- ✅ **Filtering**: Filter tasks by status
- ✅ **Searching**: Search tasks by title

### Frontend
- ✅ **Login & Registration** pages
- ✅ **Task Dashboard** with responsive grid layout
- ✅ **Search & Filter** components
- ✅ **Add/Edit/Delete** tasks with modals
- ✅ **Toast Notifications** for user feedback
- ✅ **Pagination** with Load More button
- ✅ **Auto Token Refresh** on 401 errors

---

## 📋 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT (jsonwebtoken), bcrypt |

---

## 🛠️ Installation

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd "Task Management System"
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/taskdb"
PORT=4000
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
```

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# Start development server
npm run dev
```

Backend will run on: `http://localhost:4000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on: `http://localhost:3000`

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create new user |
| POST | `/auth/login` | Login user |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout user |

### Tasks (Protected - requires Bearer token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | Get all tasks (pagination, filter, search) |
| POST | `/tasks` | Create new task |
| GET | `/tasks/:id` | Get single task |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| PATCH | `/tasks/:id/toggle` | Toggle task status |

### Query Parameters for GET /tasks

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 10) |
| status | PENDING/COMPLETED | Filter by status |
| search | string | Search by title |

---

## 🗂️ Project Structure

```
Task Management System/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   └── task.controller.ts
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts
│   │   ├── routes/
│   │   │   ├── auth.route.ts
│   │   │   └── task.route.ts
│   │   ├── types/
│   │   │   └── express.d.ts
│   │   └── index.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   ├── dashboard/
│   │   │   │   └── tasks/
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── TaskCard.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   └── FilterDropdown.tsx
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   └── tasks.ts
│   │   └── types/
│   │       └── task.ts
│   └── package.json
│
└── README.md
```

---

## 🔐 Authentication Flow

1. **Register/Login** → Receives `accessToken` + `refreshToken`
2. **API Requests** → Send `accessToken` in Authorization header
3. **Token Expires** → Automatically calls `/auth/refresh` with `refreshToken`
4. **New Token** → Retries the original request
5. **Refresh Fails** → Redirects to login page

---

## 🎨 Usage

1. Open `http://localhost:3000`
2. Register a new account or login
3. Create, edit, delete tasks
4. Use search and filter to find tasks
5. Toggle task status by clicking the checkbox

---

## 📝 License

MIT License
