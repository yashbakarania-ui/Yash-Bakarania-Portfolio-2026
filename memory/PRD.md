# Yash Bakarania — Motion Artist Portfolio

## Original Problem Statement
Build a motion artist's portfolio site for **Yash Bakarania**: bold, cinematic, experimental, dark theme, custom cursor, smooth-scroll interactions. Sections: Hero, Showreel, Selected Works (video grid), About, Software Skills, Services, Testimonials, Contact. Hidden Admin CMS Panel at `/control-room` to manage inquiries, works, showreel, testimonials, services, skills, journey, and SEO. Social links to Instagram, LinkedIn, Behance, Vimeo.

**Latest mandate (Feb 2026):** the entire stack — frontend, admin, and backend — must run in **Next.js (App Router)**.

## Architecture (current)
```
/app
├── frontend/                      # Next.js 15 (App Router) — runs on port 3000
│   ├── app/
│   │   ├── layout.jsx              # root layout, dynamic SEO from singleton
│   │   ├── page.jsx                # public home (server component, aggregates CMS)
│   │   ├── journey/page.jsx
│   │   ├── api/                    # all backend logic lives here
│   │   │   ├── health/route.js
│   │   │   ├── content/{works,testimonials,services,skills,journey,showreel,seo}/route.js
│   │   │   ├── inquiries/route.js + [id]/route.js
│   │   │   └── admin/{login,logout,me, works,testimonials,services,skills,journey,showreel,seo}/route.js (+ [id] for CRUD)
│   │   └── control-room/
│   │       ├── login/page.jsx                    # public login
│   │       └── (admin)/                           # route group — protected by layout
│   │           ├── layout.jsx                    # auth gate + sidebar
│   │           ├── page.jsx                      # dashboard
│   │           └── {inquiries,works,showreel,testimonials,services,skills,journey,seo}/page.jsx
│   ├── components/{Hero,Showreel,Works,About,Skills,Services,Testimonials,Contact,Footer,Navbar,Marquee,SmoothScroll,CustomCursor,JourneyClient}.jsx
│   ├── components/admin/{Sidebar,ResourceManager}.jsx
│   ├── lib/{auth.js,mongo.js,ensureSeed.js,seed.js,validators.js,contentService.js,utils.js}
│   ├── .env.local                  # MONGO_URL, JWT_SECRET, ADMIN_DEFAULT_*, NEXT_PUBLIC_SITE_URL
│   └── .env                        # REACT_APP_BACKEND_URL (external)
└── backend/
    └── server.py                   # FastAPI thin reverse proxy 0.0.0.0:8001/api/* → http://localhost:3000/api/*
```

The Kubernetes ingress sends `/api/*` to port 8001, so FastAPI on 8001 just streams the request to Next.js on 3000.

## Tech Stack
- **Frontend/Backend**: Next.js 15 (App Router, RSC + Route Handlers), React 19, Tailwind CSS, Lenis smooth-scroll, lucide-react, sonner toasts
- **Data**: MongoDB (collections: `admins`, `inquiries`, `works`, `testimonials`, `services`, `skills`, `journey`, `singletons`)
- **Auth**: bcryptjs + jsonwebtoken, HttpOnly cookie `yb_admin`
- **Validation**: zod
- **Proxy**: FastAPI + httpx async streaming

## Auth flow
- `/control-room/login` (public) → `POST /api/admin/login` → sets HttpOnly `yb_admin` JWT cookie
- `/control-room/(admin)/layout.jsx` calls `getCurrentAdmin()` server-side; redirects to `/login` if absent
- API routes use `requireAdmin()` which returns 401 if cookie/JWT invalid
- `POST /api/admin/logout` clears the cookie

## Admin credentials (seeded on first DB hit)
- Username: `Yash Bakarania`
- Password: `Yash@2002`
- Source: `/app/frontend/lib/ensureSeed.js` reads `ADMIN_DEFAULT_USERNAME` / `ADMIN_DEFAULT_PASSWORD` from `.env.local`

## What's been implemented
- **Feb 26, 2026** — Next.js migration completed and verified end-to-end:
  - All public sections (Hero with magnetic title, Marquee, Showreel, Works grid, About, Skills bars, Services, Testimonials carousel, Contact form, Footer) running as Next.js components
  - Lenis smooth-scroll, custom cursor with magnetic hover labels, grain overlay, reveal animations
  - Journey page (`/journey`) with chapter timeline
  - Admin CMS at `/control-room` — dashboard + Inquiries + Works + Showreel + Testimonials + Services + Skills + Journey + SEO with full CRUD via shared `ResourceManager`
  - All API routes migrated to Next.js Route Handlers under `app/api/*`
  - `ensureSeed()` auto-seeds admin user + default content on first DB read
  - FastAPI (`/app/backend/server.py`) rewritten as a thin async reverse proxy (httpx streaming) — 8001 → 3000
  - Showreel/Works `<Image>` swapped to plain `<img>` so CMS-driven URLs from any host render
  - Route group `(admin)` introduced so `/control-room/login` is exempt from auth
  - `themeColor` moved from `metadata` to `viewport` export
  - Testimonials section gets `id="testimonials"` and is now linked from the public navbar
  - 40/40 backend tests + frontend smoke + auth + CRUD verified by testing agent

## Known minor items / Backlog (P2)
- Add `data-testid` attributes to admin login inputs/submit, contact form fields, and `ResourceManager` action buttons (recommendation from test agent for E2E robustness)
- Tailwind warning: `duration-[1400ms]` is ambiguous (cosmetic compile-time warning only)
- A few dev test rows (`Test User`, `Public Test User`) remain in inquiries from earlier sessions — admin can delete from the CMS UI
- Optionally delete `/app/frontend_react_backup/` once user fully signs off on the Next.js migration

## Active credentials file
`/app/memory/test_credentials.md`
