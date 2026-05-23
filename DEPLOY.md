# Deploy J D School Salary Management System

This app has two parts:

| Part | Host on | URL example |
|------|---------|-------------|
| **Frontend** (React) | **Netlify** | https://jd-school-salary-management.netlify.app |
| **Backend** (Express API) | **Render** (free) | https://jd-school-salary-api.onrender.com |

Netlify cannot run the Node.js Express server. Deploy the API on Render first, then Netlify.

---

## Step 1 — Deploy backend on Render (free)

1. Go to [render.com](https://render.com) and sign in with GitHub.
2. **New** → **Web Service** → connect repo `jd-school-salary-management`.
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. **Environment variables** (add all):

   | Key | Value |
   |-----|--------|
   | `MONGODB_URI` | Your Atlas connection string |
   | `JWT_SECRET` | A long random secret string |
   | `MONGODB_TLS_INSECURE` | `true` (if SSL errors on Render) |
   | `CLIENT_URL` | `https://jd-school-salary-management.netlify.app` |

5. Click **Create Web Service**. Copy your API URL, e.g.  
   `https://jd-school-salary-api.onrender.com`

6. Run seed once (Render Shell or locally against Atlas):
   ```bash
   cd server && npm run seed
   ```

7. Test: open `https://YOUR-API.onrender.com/api/health` — should show `"database": "connected"`.

---

## Step 2 — Deploy frontend on Netlify

### Option A — Netlify reads `netlify.toml` (recommended)

In Netlify **Import from Git** → select the repo → Netlify auto-fills from `netlify.toml`:

| Setting | Value |
|---------|--------|
| Base directory | `client` |
| Build command | `npm run build` |
| Publish directory | `dist` |

### Option B — Manual form fields

| Field | Value |
|-------|--------|
| Branch to deploy | `main` |
| Base directory | `client` |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | *(leave empty)* |

### Environment variable (required)

| Key | Value |
|-----|--------|
| `VITE_API_URL` | `https://YOUR-RENDER-API.onrender.com/api` |

Example (your Render service):
```
VITE_API_URL=https://jd-school-salary-management.onrender.com/api
```

**Must include `/api` at the end.** Without it, login calls `/auth/login` and returns 404.

After changing env vars: **Deploys → Trigger deploy → Clear cache and deploy site**.

Click **Deploy**.

---

## Step 3 — MongoDB Atlas (production)

1. **Network Access** → allow `0.0.0.0/0` (or Render outbound IPs).
2. Use the same `MONGODB_URI` on Render as locally (with `/jd_school_salary` in the path).

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Login fails on Netlify | Set `VITE_API_URL` and redeploy Netlify |
| CORS errors | Set `CLIENT_URL` on Render to your Netlify URL |
| Blank page after refresh | `netlify.toml` redirects are included |
| API slow first request | Render free tier sleeps after ~15 min idle |

---

## Local vs production

- **Local:** Vite proxy → `http://localhost:5000/api`
- **Netlify:** `VITE_API_URL` → Render API `/api`
