# BharatChain – National Blockchain Voting System (India)

**Project Type:** PBL – Problem Based Learning  
**Prepared By:** Tirth Kamleshsinh Chauhan  
**Reg No:** 2427030288  
**Country Context:** India  

A modern, secure, blockchain-based digital voting platform inspired by Indian national elections. It aims to address EVM malfunction, VVPAT mismatch, manual counting delays, and lack of transparency.

---

## Features

- **Landing Page** – Hero, problem section, proposed solution, tech stack
- **Aadhaar-based Login (Simulation)** – 12-digit Aadhaar, OTP (use `123456`), role-based access (Voter / Admin / General Head)
- **Voting Dashboard** – Constituency, candidate list, single vote per user, success message: *"Your vote has been recorded successfully"* with transaction ID and block number
- **Real-Time Results** – Live vote count (Socket.io), bar & pie charts, public audit ledger
- **Blockchain Explorer** – Blocks with hash, previous hash, merkle root, transaction count
- **Admin Panel** – Start/stop election, add candidates, stats, fraud simulation, CSV download
- **Vote Transfer to Delhi EC** – General Head only; transfers 50k–60k votes to Delhi Election Commission at uneven intervals; sealed with **user ID fingerprint**; only authorized General Head can initiate
- **Security** – JWT, hashed Aadhaar, rate limiting, encrypted votes, one vote per Aadhaar, tamper detection (fraud simulation)
- **Future Features** – Biometric, NRI voting, quantum-resistant encryption, AI fraud, mobile app, public audit

---

## Tech Stack

| Layer      | Technology                          |
|-----------|--------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Socket.io-client |
| Backend   | Node.js, Express, MongoDB (Mongoose) |
| Blockchain| Simulated (SHA-256, 5 votes/block, merkle root) |
| Auth      | JWT, cookie, Aadhaar simulation     |

---

## Folder Structure

```
BharatChainPBL/
├── backend/
│   ├── src/
│   │   ├── config/       # DB connection
│   │   ├── models/       # User, Election, Candidate, Vote, Block, TransferLog
│   │   ├── routes/       # auth, votes, candidates, blocks, elections, results, admin, transfer
│   │   ├── middleware/   # auth, rateLimit
│   │   ├── blockchain/   # Blockchain.js, voteTransfer.js
│   │   ├── utils/        # encrypt.js
│   │   ├── server.js
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/   # Layout
│   │   ├── context/      # AuthContext
│   │   ├── lib/          # api.js, socket.js
│   │   ├── pages/        # Landing, Login, Dashboard, Results, Explorer, Admin, Transfer, Future
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── README.md
├── SETUP.md
├── DEPLOYMENT.md
└── package.json
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone and install

```bash
cd BharatChainPBL
npm run install:all
```

Or manually:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Backend environment

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, GENERAL_HEAD_SECRET
```

### 3. Seed database (optional)

```bash
cd backend
node src/seed.js
```

This creates an active election, candidates (3 parties × 3 constituencies), one **admin** (Aadhaar `123456789012`) and one **general_head** (Aadhaar `987654321098`).

### 4. Run development

**Terminal 1 – Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:5000  

### 5. Login (simulation)

- **Voter:** Any 12-digit Aadhaar (e.g. `111122223333`), OTP `123456`
- **Admin:** Aadhaar `123456789012`, OTP `123456`
- **General Head:** Aadhaar `987654321098`, OTP `123456` (for Vote Transfer)

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | /api/auth/aadhaar-login | Login with Aadhaar + OTP |
| GET    | /api/auth/me | Current user (protected) |
| POST   | /api/votes/cast | Cast vote (protected) |
| GET    | /api/votes/my-vote | My vote info (protected) |
| GET    | /api/candidates | List candidates (electionId, constituency) |
| GET    | /api/blocks | Full chain |
| GET    | /api/elections/active | Active election |
| GET    | /api/results | Vote counts by candidate |
| GET    | /api/results/ledger | Audit ledger (anonymized) |
| GET    | /api/admin/* | Admin stats, elections, CSV, fraud (admin only) |
| POST   | /api/transfer/initiate-transfer | Transfer votes to Delhi EC (General Head + fingerprint) |

---

## Vote Transfer to Delhi EC

- Only **General Head** can initiate.
- Transfers **50,000–60,000** votes (or available count) to *Delhi Election Commission of India*.
- Runs at **uneven intervals** (random delay) to reduce predictability and cyber attack surface.
- **General Head authentication** is required; transfer is sealed with **user ID fingerprint** (fingerprint hash stored with batch).
- Each batch has a unique `batchId` and `fingerprintHash` for audit.

---

## Security Notes

- Use strong `JWT_SECRET` and `GENERAL_HEAD_SECRET` in production.
- Enable HTTPS and secure cookies in production.
- Aadhaar and OTP are simulated; replace with real integration in production.
- Rate limiting and input validation are enabled on auth and vote endpoints.

---

## License

MIT.

---

**Made by:** Tirth Kamleshsinh Chauhan | Reg No: 2427030288 | PBL – Problem Based Learning | India
