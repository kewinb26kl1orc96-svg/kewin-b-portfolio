import io
import os
from pathlib import Path
from PIL import Image
import pytest
from fastapi.testclient import TestClient

# Configure isolated test environment before importing app
TEST_DIR = Path(__file__).resolve().parent / "_tmp_test_artifacts"
TEST_DIR.mkdir(parents=True, exist_ok=True)
os.environ["ENVIRONMENT"] = "test"
os.environ["DATABASE_URL"] = f"sqlite:///{(TEST_DIR / 'test_portfolio.db').as_posix()}"
os.environ["JWT_SECRET_KEY"] = "test-suite-jwt-secret-key-at-least-32-chars-long"
os.environ["UPLOAD_DIR"] = str(TEST_DIR / "uploads")
os.environ["ADMIN_INITIAL_USERNAME"] = "kewin_test_admin"
os.environ["ADMIN_INITIAL_EMAIL"] = "n27wkewin@gmail.com"
os.environ["ADMIN_INITIAL_PASSWORD"] = "StrongTestPass#2026"
os.environ["RATE_LIMIT_CONTACT_PER_MINUTE"] = "3"

from app.core.config import get_settings  # noqa: E402

get_settings.cache_clear()

from app.core.rate_limit import rate_limiter  # noqa: E402
from app.database.session import Base, engine  # noqa: E402
from app.main import create_app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    db_file = TEST_DIR / "test_portfolio.db"
    if db_file.exists():
        db_file.unlink()
    Base.metadata.drop_all(bind=engine)
    app = create_app()
    with TestClient(app) as c:
        yield c


def _login_headers(client: TestClient) -> dict[str, str]:
    resp = client.post(
        "/api/v1/auth/login",
        json={"username": "kewin_test_admin", "password": "StrongTestPass#2026"},
    )
    assert resp.status_code == 200
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_seeded_portfolio(client: TestClient):
    r_health = client.get("/api/v1/health")
    assert r_health.status_code == 200
    assert r_health.json()["database"] == "connected"

    r_bundle = client.get("/api/v1/portfolio")
    assert r_bundle.status_code == 200
    data = r_bundle.json()
    assert data["profile"]["full_name"] == "Kewin B"
    assert data["profile"]["graduation_year"] == 2030
    assert len(data["projects"]) == 3
    assert any(p["slug"] == "smart-sole-for-diabetic-patients" for p in data["projects"])
    assert len(data["education"]) == 3
    assert len(data["achievements"]) == 2


def test_admin_endpoints_reject_unauthenticated(client: TestClient):
    assert client.get("/api/v1/admin/messages").status_code == 401
    assert client.post("/api/v1/admin/projects", json={}).status_code == 401
    assert client.get("/api/v1/admin/dashboard/stats").status_code == 401


def test_admin_login_and_crud_lifecycle(client: TestClient):
    bad = client.post(
        "/api/v1/auth/login",
        json={"username": "kewin_test_admin", "password": "wrong-password"},
    )
    assert bad.status_code == 401

    headers = _login_headers(client)
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["username"] == "kewin_test_admin"

    # Create project
    created = client.post(
        "/api/v1/admin/projects",
        headers=headers,
        json={
            "title": "Test Ultrasonic Node",
            "slug": "test-ultrasonic-node",
            "description": "Test ultrasonic sensing project.",
            "detailed_description": "Detailed hardware wiring and C firmware loop.",
            "technologies": ["ESP32", "C"],
            "project_status": "Prototype",
            "featured": False,
            "display_order": 9,
        },
    )
    assert created.status_code == 201
    proj_id = created.json()["id"]

    # Fetch via public endpoint
    pub = client.get("/api/v1/projects/test-ultrasonic-node")
    assert pub.status_code == 200
    assert pub.json()["title"] == "Test Ultrasonic Node"

    # Update & delete
    upd = client.put(
        f"/api/v1/admin/projects/{proj_id}",
        headers=headers,
        json={
            "title": "Test Ultrasonic Node v2",
            "slug": "test-ultrasonic-node",
            "description": "Updated description.",
            "detailed_description": "Updated hardware details.",
            "technologies": ["ESP32", "C"],
            "project_status": "Completed Project",
            "featured": False,
            "display_order": 9,
        },
    )
    assert upd.status_code == 200
    assert upd.json()["title"] == "Test Ultrasonic Node v2"

    deleted = client.delete(f"/api/v1/admin/projects/{proj_id}", headers=headers)
    assert deleted.status_code == 204
    assert client.get("/api/v1/projects/test-ultrasonic-node").status_code == 404


def test_media_upload_validation_and_resume_download(client: TestClient):
    headers = _login_headers(client)

    # Reject invalid image payload
    bad_img = client.post(
        "/api/v1/admin/media/upload",
        headers=headers,
        data={"category": "projects"},
        files={"file": ("evil.jpg", b"not-a-real-jpeg", "image/jpeg")},
    )
    assert bad_img.status_code == 400

    # Accept genuine PNG image
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), color=(217, 130, 69)).save(buf, format="PNG")
    good_img = client.post(
        "/api/v1/admin/media/upload",
        headers=headers,
        data={"category": "projects"},
        files={"file": ("board.png", buf.getvalue(), "image/png")},
    )
    assert good_img.status_code == 201
    asset = good_img.json()
    assert asset["file_type"] == "image"
    assert asset["public_url"].startswith("/media/projects/")

    # Resume PDF download works
    r_resume = client.get("/api/v1/resume/download")
    assert r_resume.status_code == 200
    assert r_resume.headers["content-type"].startswith("application/pdf")
    assert r_resume.content.startswith(b"%PDF-")


def test_contact_submission_honeypot_and_rate_limit(client: TestClient):
    rate_limiter.reset()
    headers = _login_headers(client)

    # Honeypot rejection
    spam = client.post(
        "/api/v1/contact",
        json={
            "sender_name": "Spam Bot",
            "sender_email": "bot@example.com",
            "subject": "Promo",
            "message": "Buy something spammy right now.",
            "website": "https://spam.example.com",
        },
    )
    assert spam.status_code == 400

    # Valid submission
    ok = client.post(
        "/api/v1/contact",
        json={
            "sender_name": "Recruiter One",
            "sender_email": "recruiter@example.com",
            "subject": "Embedded Internship",
            "message": "Hello Kewin, we liked your ESP32 project and would like to connect.",
        },
    )
    assert ok.status_code == 201
    msg_id = ok.json()["id"]

    # Admin can inspect and mark read
    msgs = client.get("/api/v1/admin/messages", headers=headers)
    assert msgs.status_code == 200
    assert any(m["id"] == msg_id and m["status"] == "new" for m in msgs.json())

    patched = client.patch(
        f"/api/v1/admin/messages/{msg_id}",
        headers=headers,
        json={"status": "read"},
    )
    assert patched.status_code == 200
    assert patched.json()["status"] == "read"

    # Rate limit check (max 3/min set in test env; spam + ok already used 2 slots)
    r = client.post(
        "/api/v1/contact",
        json={
            "sender_name": "Visitor 1",
            "sender_email": "v1@example.com",
            "subject": "Inquiry",
            "message": "Valid inquiry message longer than ten characters.",
        },
    )
    assert r.status_code == 201

    limited = client.post(
        "/api/v1/contact",
        json={
            "sender_name": "Visitor Over Limit",
            "sender_email": "over@example.com",
            "subject": "Too fast",
            "message": "This request should trigger rate limiting.",
        },
    )
    assert limited.status_code == 429


def test_admin_profile_skills_education_cert_achievement_crud(client: TestClient):
    headers = _login_headers(client)

    # Skill CRUD
    sk = client.post(
        "/api/v1/admin/skills",
        headers=headers,
        json={"name": "UART", "category": "Electronics", "description": "Serial interface", "display_order": 20},
    )
    assert sk.status_code == 201
    sk_id = sk.json()["id"]
    assert client.delete(f"/api/v1/admin/skills/{sk_id}", headers=headers).status_code == 204

    # Education CRUD
    ed = client.post(
        "/api/v1/admin/education",
        headers=headers,
        json={
            "institution": "Test Institute",
            "degree": "Workshop",
            "department": "ECE",
            "academic_year": "2026",
            "graduation_year": 2030,
            "score": "Pass",
            "display_order": 10,
        },
    )
    assert ed.status_code == 201
    assert client.delete(f"/api/v1/admin/education/{ed.json()['id']}", headers=headers).status_code == 204

    # Certification CRUD
    cert = client.post(
        "/api/v1/admin/certifications",
        headers=headers,
        json={
            "title": "Embedded C Fundamentals",
            "issuing_organisation": "NPTEL",
            "issue_date": "2026",
            "display_order": 1,
        },
    )
    assert cert.status_code == 201
    assert len(client.get("/api/v1/certifications").json()) == 1
    assert client.delete(f"/api/v1/admin/certifications/{cert.json()['id']}", headers=headers).status_code == 204

    # Achievement CRUD
    ach = client.post(
        "/api/v1/admin/achievements",
        headers=headers,
        json={
            "title": "Robotics Showcase",
            "description": "Demonstrated line follower prototype.",
            "category": "Technical",
            "display_order": 10,
        },
    )
    assert ach.status_code == 201
    assert client.delete(f"/api/v1/admin/achievements/{ach.json()['id']}", headers=headers).status_code == 204

    # Dashboard stats endpoint
    stats = client.get("/api/v1/admin/dashboard/stats", headers=headers)
    assert stats.status_code == 200
    assert stats.json()["projects_count"] == 3

