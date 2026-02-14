# BharatChain – Deployment Guide

Example deployment: **Frontend on Vercel**, **Backend on Render or Railway**, **MongoDB Atlas**.

---

## 1. MongoDB Atlas

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user (username + password).
3. Network Access: add `0.0.0.0/0` (allow from anywhere) for Render/Railway, or restrict to your server IPs.
4. Copy the connection string, e.g.:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/bharatchain?retryWrites=true&w=majority`

---

## 2. Backend (Render or Railway)

### Render

1. Sign up at [render.com](https://render.com).
2. **New → Web Service**.
3. Connect your Git repo (or upload backend folder).
4. **Root directory:** `backend` (if repo is monorepo).
5. **Build command:** `npm install`
6. **Start command:** `npm start`
7. **Environment variables:**
   - `MONGODB_URI` = your Atlas URI
   - `JWT_SECRET` = long random string
   - `GENERAL_HEAD_SECRET` = long random string
   - `CORS_ORIGIN` = your frontend URL (e.g. `https://bharatchain.vercel.app`)
   - `NODE_ENV` = `production`
8. Deploy. Note the backend URL (e.g. `https://bharatchain-api.onrender.com`).

### Railway

1. Sign up at [railway.app](https://railway.app).
2. **New Project → Deploy from GitHub** (select repo, set root to `backend` if needed).
3. Add **MongoDB** plugin or use external Atlas; set `MONGODB_URI`.
4. Add variables: `JWT_SECRET`, `GENERAL_HEAD_SECRET`, `CORS_ORIGIN` (frontend URL).
5. Deploy and copy the public URL.

---

## 3. Frontend (Vercel)

1. Sign up at [vercel.com](https://vercel.com).
2. **Import** your Git repo.
3. **Root Directory:** `frontend`.
4. **Framework Preset:** Vite.
5. **Build command:** `npm run build`
6. **Output directory:** `dist`
7. **Environment variables:**
   - `VITE_API_URL` = your backend URL (e.g. `https://bharatchain-api.onrender.com`)
8. If you use `VITE_API_URL` in frontend code for API base URL, set it; otherwise ensure frontend calls the same origin or the backend URL (see below).
9. Deploy.

### Frontend API base URL

- **Same-origin (recommended):** Use Vercel rewrites so `/api` and `/socket.io` proxy to your backend. In `frontend/vite.config.js` the dev proxy is for local only; for Vercel add in **vercel.json** (project root or frontend):

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://YOUR_BACKEND_URL/api/:path*" },
    { "source": "/socket.io/:path*", "destination": "https://YOUR_BACKEND_URL/socket.io/:path*" }
  ]
}
```

- **Cross-origin:** Set frontend `api` baseURL to backend URL (e.g. `VITE_API_URL`) and enable CORS on backend with `CORS_ORIGIN` = frontend URL. Socket.io client in `frontend/src/lib/socket.js` should use `VITE_API_URL` or window location so it connects to the same backend.

---

## 4. Post-deployment checklist

- [ ] MongoDB Atlas IP allowlist includes Render/Railway IPs or `0.0.0.0/0`.
- [ ] Backend env: `CORS_ORIGIN` = exact frontend URL (no trailing slash).
- [ ] Backend env: `JWT_SECRET` and `GENERAL_HEAD_SECRET` are long and random.
- [ ] Frontend env: `VITE_API_URL` (or proxy) points to backend URL.
- [ ] Cookies: if using same-origin proxy, cookies work; if cross-origin, ensure backend sets `SameSite` and secure cookie options for HTTPS.

---

## 5. Optional: run backend and frontend on same host (e.g. Railway)

1. Deploy **backend** on Railway (or any Node host).
2. In backend, serve frontend build:
   - Build frontend: `cd frontend && npm run build`
   - In backend add: `app.use(express.static(path.join(__dirname, '../frontend/dist')));` and a catch-all SPA route.
3. Set backend env `CORS_ORIGIN` to your single app URL.
4. Single URL for both API and UI; no CORS issues for same-origin requests.

---

**Prepared by:** Tirth Kamleshsinh Chauhan | Reg No: 2427030288 | PBL | India
