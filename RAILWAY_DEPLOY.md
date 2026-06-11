# Deploy TeenConnect Frontend on Railway

This repo supports Railway deployment for the frontend:

| Target | Config | Command |
|--------|--------|---------|
| **Railway** (Node SSR) | `vite.railway.config.ts` + `Dockerfile` | `npm run build:railway` -> `npm run start` |

---

## 1. Create the Railway service

1. Open your existing Railway project (same project as API + DB).
2. **+ New** -> **GitHub Repo** -> select `MSastra/TeenConnectFE`.
3. Railway detects `Dockerfile` via `railway.toml` and builds automatically.

---

## 2. Set environment variables

In the **frontend service** -> **Variables**:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://teenconnect-api-production.up.railway.app` |
| `VITE_GOOGLE_CLIENT_ID` | *(optional; enables Continue with Google)* |
| `NODE_ENV` | `production` |

> `VITE_*` vars are baked in at **build time**. After changing them, trigger a **redeploy**.

---

## 3. Generate a public domain

**Settings** -> **Networking** -> **Generate Domain**

Example: `https://teenconnectfe-production.up.railway.app`

---

## 4. Configure backend CORS

Your API must allow the frontend origin:

```text
https://your-frontend.up.railway.app
```

Without this, browser requests to the API will fail.

---

## 5. Verify deployment

1. Open frontend URL; jobs page loads.
2. Log in; API session works.
3. DevTools -> Network; calls go to `teenconnect-api-production.up.railway.app`.
4. No CORS errors.

---

## Local Railway build test

```bash
npm install
npm run build:railway
npm run start
# open http://localhost:3000
```

---

## CLI deploy (optional)

```bash
npm i -g @railway/cli
railway login
railway link
railway up
```
