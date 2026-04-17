## Overview

This is a **multi-app MERN monorepo** that simulates a platform with **shared authentication (SSO) across subdomains** using a **JWT stored in an HTTP-only cookie**.

Apps:
- **Main App** (`app.myplatform.local:3000`): register/login + links to other apps
- **Dashboard App** (`dashboard.myplatform.local:3001`): protected, shows mock KPIs
- **Store App** (`store.myplatform.local:3002`): protected, lists products + product detail + mock cart

Backend services:
- **Auth Service** (`app.myplatform.local:5000`): `/register`, `/login`, `/logout`, `/me`
- **Dashboard Service** (`dashboard.myplatform.local:5001`): `/dashboard-data` (protected)
- **Store Service** (`store.myplatform.local:5002`): `/products`, `/products/:id`, `/cart` (protected)

---

## Architecture

### Monorepo layout

```
root/
  auth-service/
  dashboard-service/
  store-service/
  main-app/
  dashboard-app/
  store-app/
  shared/
  README.md
```

### Why subdomains matter for cookie SSO

Browsers only send cookies to matching domains.

To make **one login work across multiple apps**, the Auth Service sets:
- `Domain=.myplatform.local` (leading dot means “all subdomains”)
- `HttpOnly=true` (JS can’t read the token)
- `SameSite=Lax` (works for normal navigation and same-site XHR/fetch)

Then any request made from:
- `app.myplatform.local`
- `dashboard.myplatform.local`
- `store.myplatform.local`

…will include the same cookie, so the backend services can verify the JWT without re-login.

**Important**: if you call APIs on `localhost`, the cookie will NOT be sent (domain mismatch). That’s why this repo uses `*.myplatform.local` for both frontends and backends.

---

## Authentication strategy (SSO with cookies)

### Login flow

1. Main app calls `POST http://app.myplatform.local:5000/login` with `credentials: "include"`.
2. Auth Service validates password and sets cookie:
   - cookie name: `myplatform_token`
   - value: signed JWT
   - `httpOnly: true`
   - `domain: ".myplatform.local"`
   - `sameSite: "lax"`
3. Browser stores cookie for `.myplatform.local`.
4. Dashboard/Store apps call their own APIs with `credentials: "include"` and automatically include the cookie.

### Verification

Dashboard and Store services use the shared middleware in `shared/src/middleware/authRequired.js`:
- reads JWT from cookies
- verifies with `JWT_SECRET`
- attaches `req.user`
- returns `401` if missing/invalid

---

## Ports and URLs

### Frontend
- Main: `http://app.myplatform.local:3000`
- Dashboard: `http://dashboard.myplatform.local:3001`
- Store: `http://store.myplatform.local:3002`

### Backend
- Auth API: `http://app.myplatform.local:5000`
- Dashboard API: `http://dashboard.myplatform.local:5001`
- Store API: `http://store.myplatform.local:5002`

---

## Setup (Windows 10/11)

### 1) Add hosts file entries (required)

Edit (as Administrator):
`C:\Windows\System32\drivers\etc\hosts`

Add:
```
127.0.0.1 app.myplatform.local
127.0.0.1 dashboard.myplatform.local
127.0.0.1 store.myplatform.local
```

### 2) Start MongoDB (local)

Option A: use your local MongoDB install, and make sure it’s reachable at:
`mongodb://127.0.0.1:27017`

Option B (bonus): run MongoDB with Docker:
```bash
docker compose up -d
```

### 3) Create `.env` files

Copy each `.env.example` to `.env` and set a real `JWT_SECRET`.

- `auth-service/.env`
- `dashboard-service/.env`
- `store-service/.env`

Frontends can run without `.env` (they default to the expected local URLs), but you can also copy:
- `main-app/.env.example` → `main-app/.env`
- `dashboard-app/.env.example` → `dashboard-app/.env`
- `store-app/.env.example` → `store-app/.env`

### 4) Install dependencies

From the repo root:
```bash
npm install
```

### 5) Seed data

This creates:
- 1 default user: `test@test.com` / `123456`
- 5 products

From the repo root:
```bash
npm run seed
```

### 6) Run everything

From the repo root:
```bash
npm run dev
```

Then open:
- `http://app.myplatform.local:3000` (login with `test@test.com` / `123456`)
- click through to Dashboard / Store and verify you are already authenticated

---

## API endpoints

### Auth Service (`:5000`)
- `POST /register` `{ name, email, password }`
- `POST /login` `{ email, password }` → sets cookie
- `POST /logout` → clears cookie
- `GET /me` → returns `{ user }` if cookie is valid

### Dashboard Service (`:5001`) (protected)
- `GET /dashboard-data` → `{ user, totalUsers, revenue, orders }`

### Store Service (`:5002`) (protected)
- `GET /products` → `{ products }`
- `GET /products/:id` → `{ product }`
- `POST /cart` `{ items }` → mock response

---

## Trade-offs and future improvements

- **HTTPS & Secure cookies**: in production you should use `secure: true` and HTTPS everywhere.
- **CSRF protection**: if you store auth in cookies, add CSRF mitigations (e.g. double-submit token or SameSite=Strict where possible).
- **Central auth domain**: in a real platform you’d typically serve auth from `auth.myplatform.com` and standardize API domains.
- **Token refresh**: add refresh tokens or short-lived access tokens.
- **Shared package**: `shared/` could be published as an internal npm package with proper versioning and tests.

