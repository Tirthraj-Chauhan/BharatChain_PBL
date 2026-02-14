# Run BharatChain – Quick commands

**Use a terminal where Node works** (e.g. open a new Command Prompt or PowerShell from Start menu after installing Node.js).

## 1. Install dependencies

```powershell
cd c:\Users\hp\Desktop\BharatChainPBL\backend
npm install
```

```powershell
cd c:\Users\hp\Desktop\BharatChainPBL\frontend
npm install
```

## 2. Backend: set env and seed (first time only)

```powershell
cd c:\Users\hp\Desktop\BharatChainPBL\backend
copy .env.example .env
```

Edit `backend\.env` and set at least:
- `MONGODB_URI` (e.g. `mongodb://localhost:27017/bharatchain` if MongoDB is local)
- `JWT_SECRET` (any long random string)

Then seed the database (creates election + candidates + admin/general_head users):

```powershell
node src/seed.js
```

## 3. Start backend

```powershell
cd c:\Users\hp\Desktop\BharatChainPBL\backend
npm run dev
```

Leave this terminal open. You should see: `BharatChain API running on port 5000`

## 4. Start frontend (new terminal)

Open a **second** terminal, then:

```powershell
cd c:\Users\hp\Desktop\BharatChainPBL\frontend
npm run dev
```

## 5. Open the app

In your browser go to: **http://localhost:5173**

- **Voter:** Any 12-digit number, OTP: `123456`
- **Admin:** Aadhaar `123456789012`, OTP: `123456`
- **General Head:** Aadhaar `987654321098`, OTP: `123456`

---

**If `npm` is not recognized:** Close and reopen your terminal (or restart Cursor) after installing Node.js so the updated PATH is loaded.
