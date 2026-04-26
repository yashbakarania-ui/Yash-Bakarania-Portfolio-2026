"""Yash Bakarania Portfolio API — public + admin CMS endpoints."""
from __future__ import annotations

import hashlib
import logging
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query, Request, status
from motor.motor_asyncio import AsyncIOMotorClient
from starlette.middleware.cors import CORSMiddleware

from auth import (
    AdminDep,
    JWT_EXP_HOURS,
    create_access_token,
    hash_password,
    verify_password,
)
from models import (
    ChangePasswordRequest,
    Inquiry,
    InquiryCreate,
    Journey,
    JourneyCreate,
    LoginRequest,
    LoginResponse,
    SEO,
    Service,
    ServiceCreate,
    Showreel,
    Skill,
    SkillCreate,
    Testimonial,
    TestimonialCreate,
    Work,
    WorkCreate,
)
from seed_data import (
    SEED_JOURNEY,
    SEED_SEO,
    SEED_SERVICES,
    SEED_SHOWREEL,
    SEED_SKILLS,
    SEED_TESTIMONIALS,
    SEED_WORKS,
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Yash Bakarania Portfolio API", version="1.1.0")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


# --- helpers ---
def _now() -> datetime:
    return datetime.now(timezone.utc)


def _uuid() -> str:
    return str(uuid.uuid4())


def _serialize_dt(d: Dict[str, Any]) -> Dict[str, Any]:
    """Convert datetime fields to ISO strings for Mongo storage."""
    out = {}
    for k, v in d.items():
        if isinstance(v, datetime):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out


def _parse_dt(d: Dict[str, Any], fields=("created_at", "updated_at")) -> Dict[str, Any]:
    for f in fields:
        v = d.get(f)
        if isinstance(v, str):
            try:
                d[f] = datetime.fromisoformat(v)
            except Exception:
                d[f] = _now()
    return d


PUBLIC_PROJECTION = {"_id": 0}
WORK_PROJECTION = {"_id": 0, "id": 1, "index": 1, "title": 1, "client": 1, "year": 1,
                   "category": 1, "span": 1, "poster": 1, "video_url": 1, "desc": 1, "order": 1}
INQUIRY_PROJECTION = {"_id": 0, "id": 1, "name": 1, "email": 1, "company": 1,
                       "service": 1, "budget": 1, "message": 1, "created_at": 1, "source": 1}


# =========================================================================
# Health + legacy
# =========================================================================
@api.get("/")
async def root():
    return {"message": "Yash Bakarania Portfolio API"}


@api.get("/health")
async def health():
    db_state = "ok"
    try:
        await db.command("ping")
    except Exception:
        db_state = "down"
    return {"status": "ok", "db": db_state}


# Legacy /status endpoints (kept for back-compat smoke tests)
@api.post("/status")
async def create_status(payload: dict):
    doc = {"id": _uuid(), "client_name": payload.get("client_name", ""),
           "timestamp": _now().isoformat()}
    await db.status_checks.insert_one(doc)
    return _parse_dt(dict(doc), fields=("timestamp",))


@api.get("/status")
async def list_status(skip: int = 0, limit: int = 100):
    limit = max(1, min(limit, 200))
    cursor = db.status_checks.find({}, {"_id": 0}).skip(max(0, skip)).limit(limit)
    rows = await cursor.to_list(limit)
    return [_parse_dt(r, fields=("timestamp",)) for r in rows]


# =========================================================================
# Inquiries — public POST + admin GET / DELETE
# =========================================================================
@api.post("/inquiries", response_model=Inquiry, status_code=201)
async def create_inquiry(payload: InquiryCreate, request: Request):
    now = _now()
    new_id = _uuid()
    ip = request.client.host if request.client else ""
    ip_hash = hashlib.sha256(ip.encode("utf-8")).hexdigest() if ip else None
    user_agent = request.headers.get("user-agent")

    recent = await db.inquiries.find_one(
        {"email": payload.email, "message": payload.message},
        sort=[("created_at", -1)],
    )
    if recent and recent.get("created_at"):
        try:
            recent_at = recent["created_at"]
            if isinstance(recent_at, str):
                recent_at = datetime.fromisoformat(recent_at)
            if (now - recent_at).total_seconds() < 60:
                raise HTTPException(status_code=429,
                                    detail="Looks like you already sent this. Give it a moment.")
        except HTTPException:
            raise
        except Exception:
            pass

    doc = {
        "id": new_id, "name": payload.name, "email": payload.email,
        "company": payload.company or "", "service": payload.service,
        "budget": payload.budget, "message": payload.message,
        "created_at": now.isoformat(), "source": "website",
        "user_agent": user_agent, "ip_hash": ip_hash,
    }
    await db.inquiries.insert_one(doc)
    return Inquiry(id=new_id, name=payload.name, email=payload.email,
                   company=payload.company or "", service=payload.service,
                   budget=payload.budget, message=payload.message,
                   created_at=now, source="website")


@api.get("/inquiries", response_model=List[Inquiry])
async def list_inquiries(skip: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=200),
                         _admin=AdminDep):
    cursor = (db.inquiries.find({}, INQUIRY_PROJECTION)
              .sort("created_at", -1).skip(skip).limit(limit))
    rows = await cursor.to_list(limit)
    out: List[Inquiry] = []
    for r in rows:
        r = _parse_dt(r)
        out.append(Inquiry(**r))
    return out


@api.delete("/inquiries/{iid}")
async def delete_inquiry(iid: str, _admin=AdminDep):
    res = await db.inquiries.delete_one({"id": iid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Inquiry not found")
    return {"ok": True, "deleted": iid}


# =========================================================================
# Generic CRUD helpers for content collections
# =========================================================================
async def _list_content(coll: str, projection: Optional[dict] = None) -> List[dict]:
    cursor = db[coll].find({}, projection or PUBLIC_PROJECTION).sort("order", 1)
    rows = await cursor.to_list(1000)
    return [_parse_dt(r) for r in rows]


async def _create_content(coll: str, payload_dict: dict) -> dict:
    now = _now()
    doc = {**payload_dict, "id": _uuid(),
           "created_at": now.isoformat(), "updated_at": now.isoformat()}
    await db[coll].insert_one(doc)
    return _parse_dt(dict(doc))


async def _update_content(coll: str, doc_id: str, payload_dict: dict) -> dict:
    payload_dict = {k: v for k, v in payload_dict.items() if v is not None}
    payload_dict["updated_at"] = _now().isoformat()
    res = await db[coll].update_one({"id": doc_id}, {"$set": payload_dict})
    if res.matched_count == 0:
        raise HTTPException(404, f"{coll} item not found")
    doc = await db[coll].find_one({"id": doc_id}, PUBLIC_PROJECTION)
    return _parse_dt(doc)


async def _delete_content(coll: str, doc_id: str) -> dict:
    res = await db[coll].delete_one({"id": doc_id})
    if res.deleted_count == 0:
        raise HTTPException(404, f"{coll} item not found")
    return {"ok": True, "deleted": doc_id}


# =========================================================================
# Public content endpoints (no auth)
# =========================================================================
@api.get("/content/works")
async def public_works():
    return await _list_content("works", WORK_PROJECTION)


@api.get("/content/showreel")
async def public_showreel():
    doc = await db.singletons.find_one({"_id": "showreel"}, {"_id": 0})
    return doc or SEED_SHOWREEL


@api.get("/content/testimonials")
async def public_testimonials():
    return await _list_content("testimonials")


@api.get("/content/services")
async def public_services():
    return await _list_content("services")


@api.get("/content/skills")
async def public_skills():
    return await _list_content("skills")


@api.get("/content/journey")
async def public_journey():
    return await _list_content("journey")


@api.get("/content/seo")
async def public_seo():
    doc = await db.singletons.find_one({"_id": "seo"}, {"_id": 0})
    return doc or SEED_SEO


# =========================================================================
# Admin auth
# =========================================================================
@api.post("/admin/login", response_model=LoginResponse)
async def admin_login(payload: LoginRequest):
    user = await db.admins.find_one({"username": payload.username})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = create_access_token(payload.username, {"role": "admin"})
    return LoginResponse(
        access_token=token,
        token_type="bearer",
        expires_in=JWT_EXP_HOURS * 3600,
        user={"username": user["username"]},
    )


@api.get("/admin/me")
async def admin_me(admin=AdminDep):
    return {"username": admin.get("sub"), "role": admin.get("role", "admin")}


@api.post("/admin/change-password")
async def admin_change_password(payload: ChangePasswordRequest, admin=AdminDep):
    user = await db.admins.find_one({"username": admin["sub"]})
    if not user or not verify_password(payload.current_password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    await db.admins.update_one({"username": admin["sub"]},
                               {"$set": {"password_hash": hash_password(payload.new_password)}})
    return {"ok": True}


# =========================================================================
# Admin CRUD — works
# =========================================================================
@api.post("/admin/works", response_model=Work, status_code=201)
async def admin_create_work(payload: WorkCreate, _admin=AdminDep):
    return Work(**await _create_content("works", payload.model_dump()))


@api.put("/admin/works/{wid}", response_model=Work)
async def admin_update_work(wid: str, payload: WorkCreate, _admin=AdminDep):
    return Work(**await _update_content("works", wid, payload.model_dump()))


@api.delete("/admin/works/{wid}")
async def admin_delete_work(wid: str, _admin=AdminDep):
    return await _delete_content("works", wid)


# Admin CRUD — testimonials
@api.post("/admin/testimonials", response_model=Testimonial, status_code=201)
async def admin_create_testimonial(payload: TestimonialCreate, _admin=AdminDep):
    return Testimonial(**await _create_content("testimonials", payload.model_dump()))


@api.put("/admin/testimonials/{tid}", response_model=Testimonial)
async def admin_update_testimonial(tid: str, payload: TestimonialCreate, _admin=AdminDep):
    return Testimonial(**await _update_content("testimonials", tid, payload.model_dump()))


@api.delete("/admin/testimonials/{tid}")
async def admin_delete_testimonial(tid: str, _admin=AdminDep):
    return await _delete_content("testimonials", tid)


# Admin CRUD — services
@api.post("/admin/services", response_model=Service, status_code=201)
async def admin_create_service(payload: ServiceCreate, _admin=AdminDep):
    return Service(**await _create_content("services", payload.model_dump()))


@api.put("/admin/services/{sid}", response_model=Service)
async def admin_update_service(sid: str, payload: ServiceCreate, _admin=AdminDep):
    return Service(**await _update_content("services", sid, payload.model_dump()))


@api.delete("/admin/services/{sid}")
async def admin_delete_service(sid: str, _admin=AdminDep):
    return await _delete_content("services", sid)


# Admin CRUD — skills
@api.post("/admin/skills", response_model=Skill, status_code=201)
async def admin_create_skill(payload: SkillCreate, _admin=AdminDep):
    return Skill(**await _create_content("skills", payload.model_dump()))


@api.put("/admin/skills/{sid}", response_model=Skill)
async def admin_update_skill(sid: str, payload: SkillCreate, _admin=AdminDep):
    return Skill(**await _update_content("skills", sid, payload.model_dump()))


@api.delete("/admin/skills/{sid}")
async def admin_delete_skill(sid: str, _admin=AdminDep):
    return await _delete_content("skills", sid)


# Admin CRUD — journey
@api.post("/admin/journey", response_model=Journey, status_code=201)
async def admin_create_journey(payload: JourneyCreate, _admin=AdminDep):
    return Journey(**await _create_content("journey", payload.model_dump()))


@api.put("/admin/journey/{jid}", response_model=Journey)
async def admin_update_journey(jid: str, payload: JourneyCreate, _admin=AdminDep):
    return Journey(**await _update_content("journey", jid, payload.model_dump()))


@api.delete("/admin/journey/{jid}")
async def admin_delete_journey(jid: str, _admin=AdminDep):
    return await _delete_content("journey", jid)


# Admin singletons — showreel + seo
@api.put("/admin/showreel", response_model=Showreel)
async def admin_update_showreel(payload: Showreel, _admin=AdminDep):
    data = payload.model_dump()
    data["updated_at"] = _now().isoformat()
    await db.singletons.update_one({"_id": "showreel"}, {"$set": data}, upsert=True)
    data_out = dict(data)
    if isinstance(data_out.get("updated_at"), str):
        data_out["updated_at"] = datetime.fromisoformat(data_out["updated_at"])
    return Showreel(**data_out)


@api.get("/admin/showreel", response_model=Showreel)
async def admin_get_showreel(_admin=AdminDep):
    doc = await db.singletons.find_one({"_id": "showreel"}, {"_id": 0})
    base = doc or SEED_SHOWREEL
    base = dict(base)
    if isinstance(base.get("updated_at"), str):
        try:
            base["updated_at"] = datetime.fromisoformat(base["updated_at"])
        except Exception:
            base["updated_at"] = None
    return Showreel(**base)


@api.put("/admin/seo", response_model=SEO)
async def admin_update_seo(payload: SEO, _admin=AdminDep):
    data = payload.model_dump()
    data["updated_at"] = _now().isoformat()
    await db.singletons.update_one({"_id": "seo"}, {"$set": data}, upsert=True)
    data_out = dict(data)
    if isinstance(data_out.get("updated_at"), str):
        data_out["updated_at"] = datetime.fromisoformat(data_out["updated_at"])
    return SEO(**data_out)


@api.get("/admin/seo", response_model=SEO)
async def admin_get_seo(_admin=AdminDep):
    doc = await db.singletons.find_one({"_id": "seo"}, {"_id": 0})
    base = doc or SEED_SEO
    base = dict(base)
    if isinstance(base.get("updated_at"), str):
        try:
            base["updated_at"] = datetime.fromisoformat(base["updated_at"])
        except Exception:
            base["updated_at"] = None
    return SEO(**base)


# =========================================================================
# Mount + middleware
# =========================================================================
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================================
# Startup: ensure admin + seed defaults + indexes
# =========================================================================
async def _ensure_admin():
    default_user = os.environ.get("ADMIN_DEFAULT_USERNAME", "Admin")
    default_pw = os.environ.get("ADMIN_DEFAULT_PASSWORD", "ChangeMe123!")
    if await db.admins.count_documents({}) == 0:
        await db.admins.insert_one({
            "username": default_user,
            "password_hash": hash_password(default_pw),
            "created_at": _now().isoformat(),
        })
        logger.info("Seeded default admin user '%s'", default_user)


async def _seed_collection(coll: str, items: list):
    if await db[coll].count_documents({}) > 0:
        return
    now_iso = _now().isoformat()
    docs = [{**item, "id": _uuid(), "created_at": now_iso, "updated_at": now_iso}
            for item in items]
    if docs:
        await db[coll].insert_many(docs)
        logger.info("Seeded %d items into '%s'", len(docs), coll)


async def _seed_singleton(name: str, data: dict):
    existing = await db.singletons.find_one({"_id": name})
    if not existing:
        await db.singletons.insert_one({"_id": name, **data, "updated_at": _now().isoformat()})
        logger.info("Seeded singleton '%s'", name)


@app.on_event("startup")
async def on_startup():
    try:
        await _ensure_admin()
        await _seed_collection("works", SEED_WORKS)
        await _seed_collection("testimonials", SEED_TESTIMONIALS)
        await _seed_collection("services", SEED_SERVICES)
        await _seed_collection("skills", SEED_SKILLS)
        await _seed_collection("journey", SEED_JOURNEY)
        await _seed_singleton("showreel", SEED_SHOWREEL)
        await _seed_singleton("seo", SEED_SEO)
        await db.inquiries.create_index([("created_at", -1)])
        await db.inquiries.create_index("email")
        await db.admins.create_index("username", unique=True)
    except Exception as exc:  # pragma: no cover
        logger.warning("Startup seed/index error: %s", exc)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
