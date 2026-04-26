"""
Backend API tests for the Yash Bakarania motion artist portfolio.
The backend is now a Next.js App Router app (port 3000) reverse-proxied by
a thin FastAPI app on port 8001. We test through the EXTERNAL preview URL
(production-relevant path: ingress -> :8001 -> :3000).
"""
from __future__ import annotations

import os
import time
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://e78f2ec2-6afc-4882-bec2-5d842abcf63c.preview.emergentagent.com").rstrip("/")
LOCAL_NEXT = "http://localhost:3000"
LOCAL_PROXY = "http://localhost:8001"

ADMIN_USER = os.environ.get("ADMIN_DEFAULT_USERNAME", "Yash Bakarania")
ADMIN_PASS = os.environ.get("ADMIN_DEFAULT_PASSWORD", "Yash@2002")


# -------------------------- fixtures --------------------------
@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_session():
    """Login once for the whole session — uses HttpOnly cookie yb_admin."""
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{BASE_URL}/api/admin/login", json={"username": ADMIN_USER, "password": ADMIN_PASS}, timeout=30)
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.status_code} {r.text[:200]}")
    assert "yb_admin" in s.cookies.get_dict(), "yb_admin cookie not set after login"
    return s


# ============== Health & infrastructure ==============
class TestHealth:
    def test_health_external(self, http):
        r = http.get(f"{BASE_URL}/api/health", timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert body.get("status") == "ok"
        assert body.get("db") == "ok"

    def test_health_local_next(self, http):
        r = http.get(f"{LOCAL_NEXT}/api/health", timeout=10)
        assert r.status_code == 200
        assert r.json().get("status") == "ok"

    def test_health_local_proxy(self, http):
        r = http.get(f"{LOCAL_PROXY}/api/health", timeout=10)
        assert r.status_code == 200
        assert r.json().get("status") == "ok"


# ============== Public content reads ==============
class TestPublicContent:
    @pytest.mark.parametrize("path", ["works", "testimonials", "services", "skills", "journey"])
    def test_public_list(self, http, path):
        r = http.get(f"{BASE_URL}/api/content/{path}", timeout=15)
        assert r.status_code == 200, f"{path}: {r.text[:200]}"
        data = r.json()
        assert isinstance(data, list)

    def test_public_singletons(self, http):
        for key in ["showreel", "seo"]:
            r = http.get(f"{BASE_URL}/api/content/{key}", timeout=15)
            assert r.status_code == 200, f"{key}: {r.text[:200]}"
            assert isinstance(r.json(), dict)

    def test_public_content_has_no_mongo_id(self, http):
        r = http.get(f"{BASE_URL}/api/content/works", timeout=15)
        for item in r.json():
            assert "_id" not in item


# ============== Inquiries: public POST + dedupe ==============
class TestInquiries:
    valid_payload_factory = staticmethod(lambda msg=None: {
        "name": "TEST_Tester",
        "email": f"test_{uuid.uuid4().hex[:8]}@example.com",
        "company": "TEST_co",
        "service": "Motion Graphics",
        "budget": "$5k–$15k",
        "message": msg or f"TEST inquiry {uuid.uuid4().hex[:6]}",
    })

    def test_post_valid_returns_201(self, http):
        r = http.post(f"{BASE_URL}/api/inquiries", json=self.valid_payload_factory(), timeout=15)
        assert r.status_code == 201, r.text[:300]
        data = r.json()
        assert "id" in data
        assert data["name"] == "TEST_Tester"
        assert data["service"] == "Motion Graphics"
        # PII should be stripped from response
        assert "user_agent" not in data
        assert "ip_hash" not in data

    def test_post_invalid_returns_422(self, http):
        bad = {"name": "x", "email": "not-an-email", "service": "WrongService", "budget": "$0", "message": "hi"}
        r = http.post(f"{BASE_URL}/api/inquiries", json=bad, timeout=15)
        assert r.status_code == 422, r.text[:300]

    def test_post_duplicate_within_60s_returns_429(self, http):
        payload = self.valid_payload_factory(msg=f"DUPE_TEST_{uuid.uuid4().hex[:8]}")
        r1 = http.post(f"{BASE_URL}/api/inquiries", json=payload, timeout=15)
        assert r1.status_code == 201, r1.text[:200]
        time.sleep(0.5)
        r2 = http.post(f"{BASE_URL}/api/inquiries", json=payload, timeout=15)
        assert r2.status_code == 429, f"expected 429 got {r2.status_code}: {r2.text[:200]}"

    def test_get_inquiries_unauthenticated_401(self, http):
        r = http.get(f"{BASE_URL}/api/inquiries", timeout=15)
        assert r.status_code == 401

    def test_admin_get_inquiries_lists(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/inquiries", timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ============== Auth: login / me / logout ==============
class TestAuth:
    def test_login_success_sets_cookie(self, http):
        s = requests.Session()
        r = s.post(f"{BASE_URL}/api/admin/login",
                   json={"username": ADMIN_USER, "password": ADMIN_PASS},
                   headers={"Content-Type": "application/json"}, timeout=15)
        assert r.status_code == 200, r.text[:200]
        body = r.json()
        assert body.get("token_type") == "bearer"
        assert body.get("user", {}).get("username") == ADMIN_USER
        assert "yb_admin" in s.cookies.get_dict()

    def test_login_invalid_returns_401(self, http):
        r = http.post(f"{BASE_URL}/api/admin/login",
                      json={"username": ADMIN_USER, "password": "wrong"}, timeout=15)
        assert r.status_code == 401

    def test_me_unauth_401(self, http):
        r = requests.get(f"{BASE_URL}/api/admin/me", timeout=15)
        assert r.status_code == 401

    def test_me_authenticated(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/admin/me", timeout=15)
        assert r.status_code == 200
        body = r.json()
        # username may be at top level or under user
        username = body.get("username") or body.get("user", {}).get("username")
        assert username == ADMIN_USER

    def test_logout_clears_cookie(self, http):
        s = requests.Session()
        s.post(f"{BASE_URL}/api/admin/login",
               json={"username": ADMIN_USER, "password": ADMIN_PASS},
               headers={"Content-Type": "application/json"}, timeout=15)
        # confirm authed
        assert s.get(f"{BASE_URL}/api/admin/me", timeout=15).status_code == 200
        rl = s.post(f"{BASE_URL}/api/admin/logout", timeout=15)
        assert rl.status_code in (200, 204)
        # After logout the cookie should be cleared and /me must 401
        s2 = requests.Session()  # use a fresh one to remove sticky cookie effects
        # Use the same session; server should have set yb_admin to empty
        r2 = s.get(f"{BASE_URL}/api/admin/me", timeout=15)
        assert r2.status_code == 401, f"expected 401 after logout, got {r2.status_code}"


# ============== Admin protected endpoints reject anon ==============
class TestAdminAuthGuards:
    @pytest.mark.parametrize("path", [
        "/api/admin/me",
        "/api/admin/showreel",
        "/api/admin/seo",
    ])
    def test_get_requires_auth(self, path):
        r = requests.get(f"{BASE_URL}{path}", timeout=15)
        assert r.status_code == 401, f"{path} -> {r.status_code}"

    @pytest.mark.parametrize("path", [
        "/api/admin/works",
        "/api/admin/testimonials",
        "/api/admin/services",
        "/api/admin/skills",
        "/api/admin/journey",
    ])
    def test_post_requires_auth(self, path):
        r = requests.post(f"{BASE_URL}{path}", json={}, timeout=15)
        assert r.status_code == 401, f"{path} -> {r.status_code}"


# ============== Admin CRUD: Works ==============
class TestWorksCRUD:
    created_id = None

    def test_create_work(self, admin_session):
        payload = {
            "index": "T1", "title": "TEST_Work", "client": "TEST_Client",
            "year": "2026", "category": "Test", "span": "small",
            "poster": "https://example.com/p.jpg", "video_url": "",
            "desc": "TEST work description", "order": 999
        }
        r = admin_session.post(f"{BASE_URL}/api/admin/works", json=payload, timeout=15)
        assert r.status_code in (200, 201), r.text[:300]
        data = r.json()
        assert "id" in data
        assert data["title"] == "TEST_Work"
        TestWorksCRUD.created_id = data["id"]

    def test_work_visible_in_public(self, admin_session):
        assert TestWorksCRUD.created_id, "create test must run first"
        r = admin_session.get(f"{BASE_URL}/api/content/works", timeout=15)
        assert r.status_code == 200
        ids = [it.get("id") for it in r.json()]
        assert TestWorksCRUD.created_id in ids

    def test_update_work(self, admin_session):
        wid = TestWorksCRUD.created_id
        assert wid
        payload = {"title": "TEST_Work_Updated", "span": "large", "order": 1000}
        r = admin_session.put(f"{BASE_URL}/api/admin/works/{wid}", json=payload, timeout=15)
        assert r.status_code in (200, 204), r.text[:200]
        # verify via public list
        public = admin_session.get(f"{BASE_URL}/api/content/works", timeout=15).json()
        match = next((it for it in public if it.get("id") == wid), None)
        assert match is not None
        assert match.get("title") == "TEST_Work_Updated"

    def test_delete_work(self, admin_session):
        wid = TestWorksCRUD.created_id
        assert wid
        r = admin_session.delete(f"{BASE_URL}/api/admin/works/{wid}", timeout=15)
        assert r.status_code in (200, 204), r.text[:200]
        public = admin_session.get(f"{BASE_URL}/api/content/works", timeout=15).json()
        ids = [it.get("id") for it in public]
        assert wid not in ids


# ============== Admin CRUD: Testimonials ==============
class TestTestimonialsCRUD:
    created_id = None

    def test_create(self, admin_session):
        payload = {"quote": "TEST_Quote excellent work", "name": "TEST_Person", "role": "Director", "order": 999}
        r = admin_session.post(f"{BASE_URL}/api/admin/testimonials", json=payload, timeout=15)
        assert r.status_code in (200, 201), r.text[:200]
        data = r.json()
        assert data["name"] == "TEST_Person"
        TestTestimonialsCRUD.created_id = data["id"]

    def test_update(self, admin_session):
        tid = TestTestimonialsCRUD.created_id
        assert tid
        r = admin_session.put(f"{BASE_URL}/api/admin/testimonials/{tid}",
                              json={"quote": "TEST_Quote_Updated", "name": "TEST_Person"}, timeout=15)
        assert r.status_code in (200, 204), r.text[:200]
        public = admin_session.get(f"{BASE_URL}/api/content/testimonials", timeout=15).json()
        match = next((it for it in public if it.get("id") == tid), None)
        assert match and match["quote"] == "TEST_Quote_Updated"

    def test_delete(self, admin_session):
        tid = TestTestimonialsCRUD.created_id
        assert tid
        r = admin_session.delete(f"{BASE_URL}/api/admin/testimonials/{tid}", timeout=15)
        assert r.status_code in (200, 204)


# ============== Singletons: Showreel and SEO ==============
class TestShowreelAndSEO:
    def test_showreel_get_put_admin(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/admin/showreel", timeout=15)
        assert r.status_code == 200
        original = r.json()
        new = {
            "title": original.get("title", "Showreel — 2025"),
            "duration": original.get("duration", ""),
            "poster": original.get("poster", ""),
            "youtube_id": original.get("youtube_id", ""),
        }
        # update with marker then revert
        new_marked = {**new, "title": "TEST_Showreel_Title"}
        r2 = admin_session.put(f"{BASE_URL}/api/admin/showreel", json=new_marked, timeout=15)
        assert r2.status_code == 200, r2.text[:200]
        # verify
        pub = requests.get(f"{BASE_URL}/api/content/showreel", timeout=15).json()
        assert pub.get("title") == "TEST_Showreel_Title"
        # revert
        admin_session.put(f"{BASE_URL}/api/admin/showreel", json=new, timeout=15)

    def test_seo_get_put_admin(self, admin_session):
        r = admin_session.get(f"{BASE_URL}/api/admin/seo", timeout=15)
        assert r.status_code == 200
        original = r.json()
        keys = ["title", "description", "keywords", "og_image", "og_url", "twitter_handle", "theme_color", "favicon_url"]
        revert = {k: original.get(k, "") for k in keys}
        marked = {**revert, "title": "TEST_SEO_Title"}
        r2 = admin_session.put(f"{BASE_URL}/api/admin/seo", json=marked, timeout=15)
        assert r2.status_code == 200, r2.text[:200]
        pub = requests.get(f"{BASE_URL}/api/content/seo", timeout=15).json()
        assert pub.get("title") == "TEST_SEO_Title"
        admin_session.put(f"{BASE_URL}/api/admin/seo", json=revert, timeout=15)


# ============== Admin Inquiries delete ==============
class TestAdminInquiriesDelete:
    def test_delete_test_inquiries(self, admin_session, http):
        # create a fresh test inquiry
        payload = {
            "name": "TEST_DeleteTarget",
            "email": f"del_{uuid.uuid4().hex[:8]}@example.com",
            "company": "",
            "service": "Other",
            "budget": "< $5k",
            "message": f"TEST_to_delete_{uuid.uuid4().hex[:6]}",
        }
        r = http.post(f"{BASE_URL}/api/inquiries", json=payload, timeout=15)
        assert r.status_code == 201, r.text[:200]
        iid = r.json()["id"]
        rd = admin_session.delete(f"{BASE_URL}/api/inquiries/{iid}", timeout=15)
        assert rd.status_code in (200, 204), rd.text[:200]
        # ensure it no longer appears
        listing = admin_session.get(f"{BASE_URL}/api/inquiries", timeout=15).json()
        assert iid not in [it.get("id") for it in listing]


# ============== Proxy parity check ==============
class TestProxyParity:
    """Same endpoint should behave the same via :3000 (Next direct) and :8001 (proxy)."""
    def test_health_parity(self, http):
        a = http.get(f"{LOCAL_NEXT}/api/health", timeout=10).json()
        b = http.get(f"{LOCAL_PROXY}/api/health", timeout=10).json()
        assert a == b

    def test_content_works_parity(self, http):
        a = http.get(f"{LOCAL_NEXT}/api/content/works", timeout=10)
        b = http.get(f"{LOCAL_PROXY}/api/content/works", timeout=10)
        assert a.status_code == b.status_code == 200
        assert isinstance(a.json(), list) and isinstance(b.json(), list)


# ============== Cleanup any leftover TEST_ inquiries ==============
@pytest.fixture(scope="session", autouse=True)
def _cleanup(admin_session):
    yield
    try:
        listing = admin_session.get(f"{BASE_URL}/api/inquiries?limit=200", timeout=15).json()
        for item in listing:
            if isinstance(item, dict) and (
                str(item.get("name", "")).startswith("TEST_")
                or str(item.get("message", "")).startswith("TEST_")
                or str(item.get("message", "")).startswith("DUPE_TEST_")
            ):
                admin_session.delete(f"{BASE_URL}/api/inquiries/{item['id']}", timeout=10)
    except Exception:
        pass
