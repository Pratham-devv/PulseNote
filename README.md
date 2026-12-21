# PulseNote — Mini Social Post Application

A full-stack, mobile-first **Mini Social Post Application** inspired by the Social Page of the TaskPlanet app. Built as a single repository with cleanly separated `backend/` and `frontend/` folders.

## Features

- **Authentication:** Signup, Login, and persistent JWT session (`localStorage` + `GET /api/auth/me`).
- **Strictly Two MongoDB Collections:**
  - `users` — user profiles and `bcryptjs`-hashed passwords.
  - `posts` — post content, Cloudinary image URLs, embedded `likes`, and embedded `comments`.
- **Create Posts:** Supports text-only, image-only, or text + image posts (enforced by a Mongoose `pre('validate')` hook). Images upload via `multer` memory storage directly to Cloudinary.
- **Public Feed & Cursor Pagination:** Newest-first feed using MongoDB ObjectId cursor pagination (`_id < cursor`) with a **Load More** button and MUI `Skeleton` loading states.
- **Atomic Like Toggle:** Race-condition-safe atomic `$pull` / guarded `$push` on `post.likes` prevents duplicate likes. Clicking the likes count opens a clean dialog listing everyone who liked the post.
- **Comments:** Expandable per-post comments section with inline creation.
- **Optimistic UI:** Likes and comments update instantly in local state and automatically roll back if a server request fails.
- **Mobile-First Responsive UI:** Material UI (MUI) only (zero TailwindCSS), centered `maxWidth: 600px` column on desktop, full-width feed and bottom navigation (`Feed`, `Create`, `Account`) on mobile.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (Vite), Material UI (`@mui/material`, `@mui/icons-material`), Axios |
| **Backend** | Node.js, Express.js, Mongoose, `bcryptjs`, `jsonwebtoken`, `multer`, `cloudinary`, `cors`, `dotenv` |
| **Database** | MongoDB / MongoDB Atlas (`users` and `posts` collections only) |
| **Media** | Cloudinary (direct memory-buffer streaming) |

## Project Structure

```text
.
├── backend/
│   ├── config/
│   │   ├── cloudinary.js      # Cloudinary config & buffer upload stream helper
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # signup, login, getMe
│   │   └── postController.js  # getPosts (cursor), createPost, toggleLike, addComment
│   ├── middleware/
│   │   ├── auth.js            # JWT Bearer verification
│   │   └── upload.js          # multer memoryStorage (image-only, 5 MB limit)
│   ├── models/
│   │   ├── Post.js            # Embedded likes & comments + pre-validate hook
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── postRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   └── AuthModal.jsx
│   │   │   ├── feed/
│   │   │   │   ├── CommentSection.jsx
│   │   │   │   ├── CreatePostCard.jsx
│   │   │   │   ├── LikesDialog.jsx
│   │   │   │   ├── PostCard.jsx
│   │   │   │   └── PostSkeleton.jsx
│   │   │   └── layout/
│   │   │       ├── BottomNav.jsx
│   │   │       └── Navbar.jsx
│   │   ├── constants/
│   │   │   └── config.js
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── hooks/
│   │   │   └── usePosts.js
│   │   ├── pages/
│   │   │   ├── AccountPage.jsx
│   │   │   ├── FeedPage.jsx
│   │   │   └── LoginPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── theme.js
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
└── README.md
```

## API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/api/auth/signup` | Public | Register a new user, returns JWT + user |
| `POST` | `/api/auth/login` | Public | Log in existing user, returns JWT + user |
| `GET` | `/api/auth/me` | Protected | Get current user profile & stats |
| `PATCH` | `/api/auth/profile` | Protected | Update username (synced across posts) |
| `PATCH` | `/api/auth/change-password` | Protected | Change password (requires current password) |
| `GET` | `/api/posts?cursor=<id>&limit=10` | Public | Cursor-paginated feed (`posts`, `nextCursor`, `hasMore`) |
| `GET` | `/api/posts/mine` | Protected | Get current user's own posts |
| `POST` | `/api/posts` | Protected | Create post (`multipart/form-data`: `text`, `image`, or `imageUrl`) |
| `DELETE` | `/api/posts/:id` | Protected | Delete own post |
| `PATCH` | `/api/posts/:id/like` | Protected | Atomically toggle like for current user |
| `POST` | `/api/posts/:id/comments` | Protected | Append a comment to a post |

## Local Setup

### 1. Prerequisites
- Node.js 18+
- A MongoDB database (local or MongoDB Atlas)
- A Cloudinary account (required for image uploads)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and CLOUDINARY_* values in .env
npm run dev
```
The API will start on `http://localhost:5000`. Verify with `GET http://localhost:5000/api/health`.

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev
```
Open `http://localhost:5173` in your browser.

## Deployment Guide

### 1. MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and password.
3. In **Network Access**, allow connections from anywhere (`0.0.0.0/0`) or Render's outbound IPs.
4. Copy the connection string and replace `<username>`, `<password>`, and database name (e.g. `mini-social`).

### 2. Backend on Render
1. Push this repository to GitHub.
2. In Render, click **New → Web Service** and connect the repository.
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Set environment variables:
   - `PORT` (Render assigns automatically; optional `5000`)
   - `MONGO_URI`
   - `JWT_SECRET` (use a strong random string)
   - `CLIENT_URL` (your deployed Vercel URL, e.g. `https://your-app.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health`.

### 3. Frontend on Vercel
1. In Vercel, click **Add New → Project** and import the repository.
2. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add environment variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy. `frontend/vercel.json` is already included to handle SPA routing.
5. Update Render's `CLIENT_URL` environment variable to match the live Vercel URL if you changed it.
