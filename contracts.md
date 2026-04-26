# API Contracts — Yash Bakarania Portfolio

## Goal
Move the only piece of *real* user-generated data — the **Contact / Project Brief form** — off `localStorage` and into MongoDB. All other content (works, skills, services, testimonials, journey chapters) stays in `mock.js` for now since it's display-only and changes infrequently.

---

## What is currently MOCKED in `/app/frontend/src/data/mock.js`

| Data | Used by | Backend? |
|---|---|---|
| `artist` (name, email, phone, socials, stats, bio) | Hero, About, Contact, Footer | **Stay in mock** |
| `showreel` | Showreel section | Stay in mock |
| `works` (8 projects) | Works grid | Stay in mock |
| `skills` | Skills section | Stay in mock |
| `services` | Services section | Stay in mock |
| `testimonials` | Testimonials slider | Stay in mock |
| `journey` (5 chapters) | /journey page | Stay in mock |
| `marqueeWords` | Marquee + Footer | Stay in mock |
| **Contact form submissions** | `Contact.jsx` (currently `localStorage`) | **→ Move to backend** |

---

## Backend Endpoints (all prefixed with `/api`)

### 1. `POST /api/inquiries` — Submit a project brief
**Request body** (JSON):
```json
{
  "name": "Jane Director",
  "email": "jane@studio.com",
  "company": "Aurora Labs",        // optional
  "service": "3D Animation",       // one of allowed values
  "budget": "$5k–$15k",            // one of allowed values
  "message": "Tell me about the idea, timeline…"
}
```
**Validation**:
- `name`, `email`, `message` → required, non-empty, trimmed
- `email` → must be valid email
- `service` ∈ `["3D Animation", "Motion Graphics", "AI Storytelling", "Editing", "Other"]`
- `budget` ∈ `["< $5k", "$5k–$15k", "$15k–$40k", "$40k+"]`
- `message` → max 3000 chars (prevent spam)
- Light rate limiting via simple per-IP tracking (in-memory, optional for MVP)

**Response 201**:
```json
{
  "id": "uuid-v4",
  "name": "...", "email": "...", "company": "...",
  "service": "...", "budget": "...", "message": "...",
  "created_at": "2025-..."
}
```
**Errors**: `422` validation, `500` server.

### 2. `GET /api/inquiries` — List submitted briefs (admin, simple)
- Query params: `skip` (default 0), `limit` (default 50, max 200)
- Returns array of inquiries sorted `created_at` desc
- For MVP: not auth-protected (can add a simple shared-secret header later if needed)

### 3. `GET /api/health` — Lightweight health check
Returns `{ status: "ok", db: "ok" | "down" }`.

---

## MongoDB Schema — `inquiries` collection
```python
{
  "id": str (uuid4, also exposed as id),
  "name": str,
  "email": str,
  "company": str | "",
  "service": str,
  "budget": str,
  "message": str,
  "created_at": datetime (UTC, ISO),
  "source": "website",
  "user_agent": str | null,    # captured server-side
  "ip_hash": str | null         # sha256 of IP for light dedupe / abuse tracking
}
```
Index: `created_at` desc, `email` (for future lookup).

---

## Frontend Integration (`Contact.jsx`)
1. Replace `localStorage.setItem` with:
   ```js
   const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
   await axios.post(`${API}/inquiries`, payload);
   ```
2. On success → keep existing `toast.success` + checkmark animation.
3. On 422 → show `toast.error` with the first validation message.
4. On network/500 → show `toast.error("Something went wrong, please email me directly")` with mailto fallback.
5. Disable the submit button while in-flight.
6. Keep all other Contact UX (pills, smooth scroll, cursor) untouched.

---

## Out of scope (for this iteration)
- Auth / admin dashboard
- Email notifications (can add Resend/SMTP later)
- Newsletter
- Persisting works/journey in DB
- File uploads (no attachments needed in brief)
