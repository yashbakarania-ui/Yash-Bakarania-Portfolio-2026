from fastapi import FastAPI, APIRouter, Request, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import hashlib
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, field_validator
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Yash Bakarania Portfolio API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# =========================
# Existing scaffold models
# =========================
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


# =========================
# Inquiry (Project Brief) models
# =========================
ALLOWED_SERVICES = {"3D Animation", "Motion Graphics", "AI Storytelling", "Editing", "Other"}
ALLOWED_BUDGETS = {"< $5k", "$5k–$15k", "$15k–$40k", "$40k+"}


class InquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    company: Optional[str] = Field(default="", max_length=160)
    service: str
    budget: str
    message: str = Field(..., min_length=5, max_length=3000)

    @field_validator("name", "company", "message")
    @classmethod
    def strip_whitespace(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        return v.strip()

    @field_validator("service")
    @classmethod
    def validate_service(cls, v: str) -> str:
        if v not in ALLOWED_SERVICES:
            raise ValueError(f"service must be one of {sorted(ALLOWED_SERVICES)}")
        return v

    @field_validator("budget")
    @classmethod
    def validate_budget(cls, v: str) -> str:
        if v not in ALLOWED_BUDGETS:
            raise ValueError(f"budget must be one of {sorted(ALLOWED_BUDGETS)}")
        return v


class Inquiry(BaseModel):
    id: str
    name: str
    email: EmailStr
    company: Optional[str] = ""
    service: str
    budget: str
    message: str
    created_at: datetime
    source: str = "website"


# =========================
# Routes
# =========================
@api_router.get("/")
async def root():
    return {"message": "Yash Bakarania Portfolio API"}


@api_router.get("/health")
async def health():
    db_state = "ok"
    try:
        await db.command("ping")
    except Exception as exc:  # pragma: no cover
        logging.exception("Mongo ping failed: %s", exc)
        db_state = "down"
    return {"status": "ok", "db": db_state}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.dict())
    payload = status_obj.dict()
    if isinstance(payload.get("timestamp"), datetime):
        payload["timestamp"] = payload["timestamp"].isoformat()
    await db.status_checks.insert_one(payload)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(skip: int = 0, limit: int = 100):
    limit = max(1, min(limit, 200))
    skip = max(0, skip)
    cursor = (
        db.status_checks
        .find({}, {"_id": 0, "id": 1, "client_name": 1, "timestamp": 1})
        .skip(skip)
        .limit(limit)
    )
    status_checks = await cursor.to_list(limit)
    for check in status_checks:
        if isinstance(check.get('timestamp'), str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# ---- Inquiries ----
@api_router.post("/inquiries", response_model=Inquiry, status_code=201)
async def create_inquiry(payload: InquiryCreate, request: Request):
    now = datetime.now(timezone.utc)
    new_id = str(uuid.uuid4())

    # Hash IP (privacy-respecting, used only for soft dedupe / abuse tracking)
    ip = request.client.host if request.client else ""
    ip_hash = hashlib.sha256(ip.encode("utf-8")).hexdigest() if ip else None
    user_agent = request.headers.get("user-agent")

    # Light dedupe: same email + identical message in last 60 seconds → reject
    recent = await db.inquiries.find_one(
        {
            "email": payload.email,
            "message": payload.message,
        },
        sort=[("created_at", -1)],
    )
    if recent and recent.get("created_at"):
        try:
            recent_at = recent["created_at"]
            if isinstance(recent_at, str):
                recent_at = datetime.fromisoformat(recent_at)
            if (now - recent_at).total_seconds() < 60:
                raise HTTPException(
                    status_code=429,
                    detail="Looks like you already sent this. Give it a moment.",
                )
        except HTTPException:
            raise
        except Exception:
            pass  # never block real submissions on dedupe parsing issues

    doc = {
        "id": new_id,
        "name": payload.name,
        "email": payload.email,
        "company": payload.company or "",
        "service": payload.service,
        "budget": payload.budget,
        "message": payload.message,
        "created_at": now.isoformat(),
        "source": "website",
        "user_agent": user_agent,
        "ip_hash": ip_hash,
    }
    await db.inquiries.insert_one(doc)

    return Inquiry(
        id=new_id,
        name=payload.name,
        email=payload.email,
        company=payload.company or "",
        service=payload.service,
        budget=payload.budget,
        message=payload.message,
        created_at=now,
        source="website",
    )


@api_router.get("/inquiries", response_model=List[Inquiry])
async def list_inquiries(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
):
    cursor = (
        db.inquiries.find(
            {},
            {
                "_id": 0,
                "id": 1,
                "name": 1,
                "email": 1,
                "company": 1,
                "service": 1,
                "budget": 1,
                "message": 1,
                "created_at": 1,
                "source": 1,
            },
        )
        .sort("created_at", -1)
        .skip(skip)
        .limit(limit)
    )
    rows = await cursor.to_list(limit)
    out: List[Inquiry] = []
    for r in rows:
        ca = r.get("created_at")
        if isinstance(ca, str):
            try:
                ca = datetime.fromisoformat(ca)
            except Exception:
                ca = datetime.now(timezone.utc)
        out.append(
            Inquiry(
                id=r.get("id"),
                name=r.get("name", ""),
                email=r.get("email", ""),
                company=r.get("company", ""),
                service=r.get("service", "Other"),
                budget=r.get("budget", "$5k–$15k"),
                message=r.get("message", ""),
                created_at=ca,
                source=r.get("source", "website"),
            )
        )
    return out


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def ensure_indexes():
    try:
        await db.inquiries.create_index([("created_at", -1)])
        await db.inquiries.create_index("email")
    except Exception as exc:  # pragma: no cover
        logger.warning("Index creation failed: %s", exc)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
