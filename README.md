# Kewin B — Full-Stack Engineering Portfolio & Dynamic CMS
**Live Portfolio:** https://kewin-b-portfolio.vercel.app  
**Live Backend Health:** https://kewin-portfolio-api.onrender.com/api/v1/health

Production-ready full-stack engineering portfolio for **Kewin B** (B.E. Electronics & Communication Engineering student at KPR Institute of Engineering and Technology, Class of 2030).

## Architecture

- **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router v7, TanStack Query, Lucide Icons.
- **Backend (`backend/`)**: Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic migrations, Pydantic v2, Argon2 password hashing (`pwdlib`), PyJWT authentication, Pillow image optimization, ReportLab factual PDF resume generator, sliding-window rate limiting.
- **Database**: PostgreSQL primary schema (`admin_users`, `profile`, `projects`, `skills`, `education`, `certifications`, `achievements`, `contact_messages`, `media_assets`) with Alembic migrations.
- **Media Storage**: Local disk (`uploads/`) for development and pluggable **Cloudinary** or **S3-compatible** storage for production.

## Local Development (Custom Ports)

This project is configured by default to run on non-usual local ports so it stays isolated from standard port conflicts:
- **Frontend UI**: `http://127.0.0.1:4780`
- **Backend API & Docs**: `http://127.0.0.1:8790` (`/api/docs`)

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env  # Edit DATABASE_URL, JWT_SECRET_KEY, and admin provisioning vars
alembic upgrade head
python -m app.cli create-admin
uvicorn app.main:app --host 127.0.0.1 --port 8790 --reload
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:4780`.

### 3. Docker Compose (PostgreSQL + Backend + Frontend)

```bash
cp .env.example .env
# Edit .env with strong POSTGRES_PASSWORD, JWT_SECRET_KEY, and ADMIN_INITIAL_* values
docker compose up --build
```

## Public Zero-Cost Cloud Deployment (No Credit Card Required)

1. **GitHub**: Push this repository to a public repository under `https://github.com/kewinb26kl1orc96-svg`.
2. **Persistent PostgreSQL (Neon Free — `$0/mo`, no card)**:
   - Create a free Neon PostgreSQL project (1 GB permanent storage, 100 CU-hours/month) and copy the `postgresql://...` connection string.
3. **Media Storage (Cloudinary Free — `$0/mo`, no card)**:
   - Use a free Cloudinary account (25 monthly credits) so uploaded images/PDFs persist across Render restarts.
4. **Backend API (Render Free Web Service — `$0/mo`, no card)**:
   - Connect the GitHub repo via `render.yaml` (`plan: free`, `autoDeploy: true`, health check `/api/v1/health`).
   - Set environment variables: `ENVIRONMENT=production`, `DATABASE_URL` (Neon connection string), `ALLOWED_ORIGINS` (your Vercel URL), `STORAGE_PROVIDER=cloudinary` (`CLOUDINARY_*`), and initial admin credentials (`ADMIN_INITIAL_USERNAME`, `ADMIN_INITIAL_EMAIL`, `ADMIN_INITIAL_PASSWORD`).
5. **Frontend (Vercel Hobby — `$0/mo`, no card)**:
   - Import the repository in Vercel with Root Directory `frontend`.
   - Set environment variable `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`.
6. **Free-Tier Limitations (Disclosed)**:
   - Render Free web services sleep after **15 minutes of inactivity** (~30–60s cold start on first request) and share **750 free instance hours/month**.
   - Neon Free scales compute to zero after **5 minutes of inactivity** (~1–3s wake-up) with **1 GB** storage and **100 CU-hours/month** (data is preserved permanently, not deleted after 30 days).
   - Vercel Hobby is strictly for personal, non-commercial use (**100 GB** monthly bandwidth).

## Running Tests

```bash
cd backend
pytest -v
```
