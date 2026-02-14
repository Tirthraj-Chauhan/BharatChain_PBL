# BharatChain – Setup Instructions

## Prerequisites

- **Node.js** 18 or higher ([nodejs.org](https://nodejs.org))
- **MongoDB** 6+ (local install or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)
- **Git** (optional, for clone)

---

## Step 1: Install dependencies

From project root `BharatChainPBL`:

```bash
npm run install:all
```

This runs `npm install` in root, `backend`, and `frontend`.  
If you prefer to do it manually:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

---

## Step 2: MongoDB

**Option A – Local MongoDB**

1. Install MongoDB and start the service.
2. Default URI: `mongodb://localhost:27017`

**Option B – MongoDB Atlas**

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and get the connection string.
3. Use a URI like: `mongodb+srv://USER:PASSWORD@cluster.mongodb.net/bharatchain?retryWrites=true&w=majority`

---

## Step 3: Backend environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/bharatchain
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:5173
GENERAL_HEAD_SECRET=your-general-head-secret-change-in-production
```

- Replace `MONGODB_URI` with your MongoDB connection string if not local.
- Use long, random values for `JWT_SECRET` and `GENERAL_HEAD_SECRET` in production.

---

## Step 4: Seed the database (first run)

From `backend` folder:

```bash
node src/seed.js
```

This will:

- Create an election: **Lok Sabha 2024 Simulation** (status: active).
- Add candidates for 3 constituencies (Mumbai North, Delhi South, Bangalore Central).
- Create **admin** user (Aadhaar hash for `123456789012`).
- Create **general_head** user (Aadhaar hash for `987654321098`).

You can run it once; it skips if the election already exists.

---

## Step 5: Start backend

From project root or from `backend`:

```bash
cd backend
npm run dev
```

You should see: `BharatChain API running on port 5000` and `MongoDB Connected`.

---

## Step 6: Start frontend

In a **second terminal**:

```bash
cd frontend
npm run dev
```

Vite will show something like: `Local: http://localhost:5173/`

---

## Step 7: Open the app

1. Open **http://localhost:5173** in your browser.
2. Use **Cast Your Vote** or **Login**.
3. **Voter:** Any 12-digit number (e.g. `111122223333`), OTP: `123456`.
4. **Admin:** Aadhaar `123456789012`, OTP `123456`.
5. **General Head:** Aadhaar `987654321098`, OTP `123456` (for Transfer page).

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| MongoDB connection error | Check `MONGODB_URI`, ensure MongoDB is running or Atlas IP allowlist includes your IP. |
| Port 5000 in use | Change `PORT` in `backend/.env`. |
| Port 5173 in use | Vite will prompt for another port or set in `frontend/vite.config.js`. |
| API 404 from frontend | Ensure backend is running and frontend proxy is used (dev uses `/api` → `http://localhost:5000`). |
| Socket not connecting | Ensure backend is running on the port in `frontend/src/lib/socket.js` (default `http://localhost:5000`). |

---

## Production build

```bash
cd frontend
npm run build
```

Static files are in `frontend/dist`. Serve them with any static host or your backend (see DEPLOYMENT.md).

Backend:

```bash
cd backend
npm start
```

Use a process manager (e.g. PM2) and set `NODE_ENV=production` and secure env vars.
