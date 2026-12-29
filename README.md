# Kewin B — Full-Stack Engineering Portfolio & Dynamic CMS
**Primary Website (GitHub Pages):** https://kewinb26kl1orc96-svg.github.io/kewin-b-portfolio/  
**Backup Deployment (Vercel):** https://kewin-b-portfolio.vercel.app  
**Backend API Health (Render):** https://kewin-portfolio-api.onrender.com/api/v1/health

Full-stack engineering portfolio and dynamic CMS for **Kewin B** (B.E. Electronics & Communication Engineering student at KPR Institute of Engineering and Technology, Class of 2030).

## Architecture

- **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router v7, TanStack Query, Lucide Icons, dynamic per-route SEO/canonical tags, `sitemap.xml`, and `robots.txt`.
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

## Public Zero-Cost Cloud Deployment

1. **Primary Frontend (GitHub Pages — `$0/mo`)**:
   - Auto-deployed on every push to `main` via `.github/workflows/deploy-pages.yml` (`VITE_BASE_PATH=/kewin-b-portfolio/`, `VITE_API_BASE_URL=https://kewin-portfolio-api.onrender.com/api/v1`, `VITE_SITE_URL=https://kewinb26kl1orc96-svg.github.io/kewin-b-portfolio`).
   - Pre-renders static route shells (`about`, `skills`, `projects`, etc.) plus `404.html` SPA fallback via `frontend/scripts/prepare-gh-pages.mjs`.
2. **Backup Frontend (Vercel Hobby — `$0/mo`)**:
   - Root Directory `frontend`, `VITE_API_BASE_URL=https://kewin-portfolio-api.onrender.com/api/v1`, served at `https://kewin-b-portfolio.vercel.app`.
3. **Backend API (Render Free Web Service — `$0/mo`)**:
   - Deployed via `render.yaml` (`plan: free`, `autoDeploy: true`, health check `/api/v1/health`).
   - `ALLOWED_ORIGINS` allows both GitHub Pages and Vercel backup origins:
     `https://kewinb26kl1orc96-svg.github.io,https://kewin-b-portfolio.vercel.app`
4. **Persistent PostgreSQL (Neon Free — `$0/mo`) & Media (Cloudinary Free — `$0/mo`)**:
   - Managed PostgreSQL 16 database (`1 GB` permanent storage, `100 CU-hours/month`) and Cloudinary (`25` monthly credits) preserve data and uploads across container restarts.
5. **Free-Tier Limitations (Disclosed)**:
   - Render Free web services sleep after **15 minutes of inactivity** (~30–60s cold start on first request) and share **750 free instance hours/month**.
   - Neon Free scales compute to zero after **5 minutes of inactivity** (~1–3s wake-up) with **1 GB** storage and **100 CU-hours/month**.
   - Vercel Hobby is strictly for personal, non-commercial use (**100 GB** monthly bandwidth).

## Running Tests

```bash
cd backend
pytest -v
```
