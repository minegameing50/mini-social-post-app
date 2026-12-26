# Mini Social Post App

A small social media app where users can sign up, log in, create posts with
text and/or a photo, see a public feed of everyone's posts, and like and
comment on any post.

## Tech stack

- **Frontend:** React (Vite) with basic CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas — only two collections, `users` and `posts`.
  Likes, comments, saves and views are stored inside each post.

## Features

- Signup and login with email and password (passwords are hashed with bcrypt,
  login returns a JWT token)
- Create a post with text, a photo, or both (either one is enough)
- Public feed showing every user's posts, newest first, with username,
  like count and comment count
- Like/unlike any post; usernames of people who liked are saved and shown
- Comment on any post; commenter's username, name and photo are shown
- User profiles with photo, banner, bio and about
- Follow other users, save posts, view counts, and message other users
- New posts and messages appear automatically every few seconds

## How to run locally

### Backend

```
cd backend
npm install
```

Create a `.env` file in `backend/` (see `.env.example`):

```
MONGO_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<a long random secret>
PORT=5000
```

Then start it:

```
npm start
```

### Frontend

```
cd frontend
npm install
```

Create a `.env` file in `frontend/` (see `.env.example`):

```
VITE_API_URL=http://localhost:5000
```

Then start it:

```
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

## Deployment

- Backend: Render (root directory `backend`, start command `npm start`,
  environment variables `MONGO_URI` and `JWT_SECRET`)
- Frontend: Vercel (root directory `frontend`, environment variable
  `VITE_API_URL` set to the backend's public address)
- Database: MongoDB Atlas
