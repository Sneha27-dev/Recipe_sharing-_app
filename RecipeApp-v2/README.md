# Recipe Sharing App — MERN Stack

A full-stack recipe sharing web application built with MongoDB, Express.js, React.js, and Node.js.

## Project Structure

```
RecipeApp/
├── server/   → Node.js + Express backend (runs on port 3001)
└── client/   → React.js frontend (runs on port 3000)
```

## ⚙️ Setup & Run Instructions

### Step 1 — Setup the Server

```bash
cd server
npm install
```

> The `.env` file is already included with your MongoDB credentials.
> ⚠️ Do NOT push `.env` to GitHub — it's in `.gitignore`

```bash
npm start
```

Server will start at: **http://localhost:3001**

---

### Step 2 — Setup the Client (open a new terminal)

```bash
cd client
npm install
npm start
```

Frontend will open at: **http://localhost:3000**

---

## Features

- User Registration & Login (JWT Authentication)
- Browse all shared recipes
- Create new recipes with ingredients, instructions, image & cooking time
- Save favourite recipes
- Logout functionality

## Tech Stack

| Layer    | Technology                  |
|----------|-----------------------------|
| Frontend | React.js, React Router, Axios |
| Backend  | Node.js, Express.js         |
| Database | MongoDB Atlas               |
| Auth     | JWT, bcrypt                 |
