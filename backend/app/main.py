from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1 import admin, auth, public
from app.core.config import get_settings
from app.database.session import Base, SessionLocal, engine
from app.middleware.security import SecurityHeadersMiddleware
from app.services.seed_service import seed_portfolio_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    # Ensure schema exists in dev/test and idempotently seed verified profile data
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_portfolio_data(db)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
    app.include_router(public.router, prefix=settings.API_V1_PREFIX)
    app.include_router(admin.router, prefix=settings.API_V1_PREFIX)

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    app.mount(settings.PUBLIC_MEDIA_URL_PREFIX, StaticFiles(directory=str(upload_dir)), name="media")

    # Optional unified SPA static serving when deployed as a single full-stack container/server
    if settings.SERVE_FRONTEND:
        dist_dir = Path(settings.FRONTEND_DIST_DIR)
        if dist_dir.exists():
            assets_dir = dist_dir / "assets"
            images_dir = dist_dir / "images"
            if assets_dir.exists():
                app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="spa-assets")
            if images_dir.exists():
                app.mount("/images", StaticFiles(directory=str(images_dir)), name="spa-images")

            @app.get("/{full_path:path}", include_in_schema=False)
            async def serve_spa(full_path: str):
                candidate = (dist_dir / full_path).resolve()
                if full_path and candidate.is_file() and str(candidate).startswith(str(dist_dir.resolve())):
                    return FileResponse(str(candidate))
                return FileResponse(str(dist_dir / "index.html"))

    return app


app = create_app()
