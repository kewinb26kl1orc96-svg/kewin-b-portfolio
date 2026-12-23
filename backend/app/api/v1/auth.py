from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin, touch_last_login
from app.core.config import get_settings
from app.core.rate_limit import get_client_ip, rate_limiter
from app.core.security import create_access_token, hash_password, verify_password
from app.database.session import get_db
from app.models.portfolio import AdminUser
from app.repositories.portfolio_repo import get_admin_by_username
from app.schemas.portfolio import AdminUserOut, LoginRequest, PasswordChangeRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> TokenResponse:
    """Authenticate an administrator and issue a signed JWT access token."""
    settings = get_settings()
    ip = get_client_ip(request)
    rate_limiter.check(f"login:{ip}", max_requests=settings.RATE_LIMIT_LOGIN_PER_MINUTE, window_seconds=60)

    admin = get_admin_by_username(db, payload.username.strip())
    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    if not admin.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin account is disabled.")

    touch_last_login(db, admin)
    token = create_access_token(subject=admin.username, user_id=admin.id, role=admin.role)
    return TokenResponse(
        access_token=token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.get("/me", response_model=AdminUserOut)
def get_me(current_admin: AdminUser = Depends(get_current_admin)) -> AdminUser:
    """Return the authenticated admin profile."""
    return current_admin


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    payload: PasswordChangeRequest,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> None:
    """Update the authenticated administrator's password."""
    if not verify_password(payload.current_password, current_admin.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    current_admin.password_hash = hash_password(payload.new_password)
    db.add(current_admin)
    db.commit()
