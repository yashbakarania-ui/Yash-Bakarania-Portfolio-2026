# Deploying to Vercel

## ✅ Pre-flight (already done)
- `next build` passes cleanly (32s, 41 routes, 0 errors).
- Suspense boundary added around `useSearchParams()` in `/control-room/login` (was the only build blocker).
- `Testimonials` `useEffect` dep warning fixed.
- `vercel.json` and `.vercelignore` committed.
- Production `next start` smoke-tested locally — home, journey, login, API health, admin login round-trip all 200.

## 🔑 What you need before clicking deploy

### 1. A MongoDB Atlas connection string (required)
Vercel is serverless — `mongodb://localhost:27017` will not work in production.
1. Go to https://cloud.mongodb.com → sign up (free).
2. Create a free **M0 cluster** (any region close to your users).
3. **Database Access** → add a user (e.g. `yash` / strong password).
4. **Network Access** → add IP `0.0.0.0/0` (allow from anywhere — required for Vercel's dynamic IPs).
5. **Connect → Drivers → Node.js** → copy the SRV string. It looks like:
   `mongodb+srv://yash:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<password>` with the actual password (URL-encode special characters).

### 2. (Optional but recommended) Push the repo to GitHub
The fastest Vercel flow is GitHub → Import → Deploy. Use the **"Save to Github"** feature in this chat input box to push the repo.

## 🚀 Deploy steps

### Option A — GitHub + Vercel dashboard (recommended)
1. **Save to Github** via the chat input box.
2. Go to https://vercel.com/new
3. **Import** your GitHub repo.
4. When asked for the **Root Directory**, choose: `frontend`
   *(This is critical — the Next.js app lives in `/frontend`, not the repo root.)*
5. **Framework Preset** auto-detects as **Next.js**.
6. **Environment Variables** → add these (mark each as "Production" + "Preview" + "Development"):

   | Key | Value |
   |---|---|
   | `MONGO_URL` | `mongodb+srv://yash:...@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority` |
   | `DB_NAME` | `yash_portfolio` (or any name you prefer) |
   | `JWT_SECRET` | A long random string — generate one with: `openssl rand -hex 48` |
   | `JWT_EXP_HOURS` | `24` |
   | `ADMIN_DEFAULT_USERNAME` | `Yash Bakarania` |
   | `ADMIN_DEFAULT_PASSWORD` | `Yash@2002` (change this if you want — admin gets seeded on the first DB hit) |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-app.vercel.app` (fill after first deploy with the real Vercel URL, then redeploy) |

7. Click **Deploy**. First build takes ~1–2 min.

### Option B — Vercel CLI from this terminal
*Only if you'd rather skip GitHub.*

```bash
cd /app/frontend
npx vercel login        # follow the email link
npx vercel               # interactive deploy (creates the project)
npx vercel env add MONGO_URL production       # paste your Atlas string
npx vercel env add DB_NAME production         # e.g. yash_portfolio
npx vercel env add JWT_SECRET production      # paste a long random string
npx vercel env add JWT_EXP_HOURS production   # 24
npx vercel env add ADMIN_DEFAULT_USERNAME production   # Yash Bakarania
npx vercel env add ADMIN_DEFAULT_PASSWORD production   # Yash@2002 (or new)
npx vercel --prod        # promote to production
```

## 🧪 Post-deploy verification (60 seconds)
On your live URL `https://your-app.vercel.app`:

```bash
LIVE=https://your-app.vercel.app
curl -s "$LIVE/api/health"                        # → {"status":"ok","db":"ok"}
curl -s -o /dev/null -w "%{http_code}\n" "$LIVE/"             # → 200
curl -s -o /dev/null -w "%{http_code}\n" "$LIVE/journey"      # → 200
curl -s -X POST "$LIVE/api/admin/login" \
     -H "Content-Type: application/json" \
     -d '{"username":"Yash Bakarania","password":"Yash@2002"}'  # → JWT + 200
```

Visit `https://your-app.vercel.app/control-room/login` → log in → confirm Inquiries/Works/Experience/etc. all load.

## ⚠️ Notes
- `/app/backend/server.py` (the FastAPI proxy) **is not deployed to Vercel**. It only existed to satisfy this Kubernetes preview environment's ingress. On Vercel, Next.js serves `/api/*` natively.
- The first request to any API/admin page will trigger `ensureSeed()` which auto-creates the admin user + default content (Works, Skills, Services, Experience, Journey, Testimonials, SEO, Showreel) in your Atlas DB.
- If you change `ADMIN_DEFAULT_PASSWORD` **after** the first deploy, it will NOT update the existing admin (seed is idempotent). Either: (a) set it before first deploy, or (b) drop the `admins` collection in Atlas and let it re-seed.
- Custom domain: in the Vercel dashboard → Settings → Domains. Don't forget to update `NEXT_PUBLIC_SITE_URL` after.
