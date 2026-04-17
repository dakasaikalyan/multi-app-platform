## Overview

This is a multi-app MERN monorepo that demonstrates shared authentication with cookie-based sessions.

Apps:
- Main App (`http://localhost:3000`)
- Dashboard App (`http://localhost:3001`)
- Store App (`http://localhost:3002`)

Backend services:
- Auth Service (`http://localhost:5000`)
- Dashboard Service (`http://localhost:5001`)
- Store Service (`http://localhost:5002`)

The platform uses environment-driven API URLs (no hostname detection and no hosts-file requirement).

---

## Architecture

### Monorepo layout

```

### Frontend API layer

- Each app uses a centralized Axios client (`shared/frontend/apiClient.js`).
- `withCredentials: true` is enabled on all requests.
- A response interceptor handles `401` globally and redirects to login for protected apps.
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

### Local cookie behavior

In local development, cookies are set without a `Domain` attribute so browser matching works naturally for `localhost`.

In production-style deployments, set `COOKIE_DOMAIN` to your shared parent domain if needed.

---

## Authentication strategy (SSO with cookies)

### Login flow

1. Main app calls `POST http://localhost:5000/login` with `credentials: "include"`.
2. Auth Service validates password and sets cookie:
   - cookie name: `myplatform_token`
   - value: signed JWT
   - `httpOnly: true`
   - `domain: undefined` (local) or configured via `COOKIE_DOMAIN`
   - `sameSite: "lax"`
3. Browser stores the cookie for the current host.
4. Dashboard/Store apps call their own APIs with `credentials: "include"` and automatically include the cookie.

### Verification

Dashboard and Store services use the shared middleware in `shared/src/middleware/authRequired.js`:
- reads JWT from cookies
- verifies with `JWT_SECRET`
- attaches `req.user`
- returns `401` if missing/invalid

### Global logout

- Logout is always executed through Auth Service (`POST /logout`).
- Cookie clearing invalidates session for Dashboard and Store immediately.

---

## Ports and URLs

### Frontend
- Main: `http://localhost:3000`
- Dashboard: `http://localhost:3001`
- Store: `http://localhost:3002`

### Backend
- Auth API: `http://localhost:5000`
- Dashboard API: `http://localhost:5001`
- Store API: `http://localhost:5002`

---

## Setup (Windows 10/11)

### 1) No hosts file needed

Localhost routing is supported out of the box. No DNS or hosts mapping is required.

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

Frontend env keys:

```bash
VITE_ENV=local
VITE_API_AUTH=http://localhost:5000
VITE_API_DASH=http://localhost:5001
VITE_API_STORE=http://localhost:5002
VITE_APP_MAIN=http://localhost:3000
VITE_APP_DASHBOARD=http://localhost:3001
VITE_APP_STORE=http://localhost:3002
```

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
- `http://localhost:3000` (login with `test@test.com` / `123456`)
- click through to Dashboard / Store and verify authenticated access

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

## Limitations

- True cross-subdomain cookie behavior cannot be fully simulated without DNS/hosts changes.
- Local mode therefore uses localhost-safe cookies (no cookie domain attribute).
- SSO semantics are preserved by centralized auth validation and shared cookie session handling across services.

