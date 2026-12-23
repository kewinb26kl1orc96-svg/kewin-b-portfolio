import argparse
import getpass
from sqlalchemy import select

from app.core.security import hash_password
from app.database.session import Base, SessionLocal, engine
from app.models.portfolio import AdminUser
from app.services.seed_service import seed_portfolio_data


def cmd_create_admin(args: argparse.Namespace) -> None:
    Base.metadata.create_all(bind=engine)
    username = args.username or input("Admin username: ").strip()
    email = args.email or input("Admin email: ").strip()
    password = args.password or getpass.getpass("Admin password (min 8 chars): ")
    if len(password) < 8:
        raise SystemExit("Error: password must be at least 8 characters.")

    with SessionLocal() as db:
        existing = db.scalar(select(AdminUser).where(AdminUser.username == username))
        if existing:
            existing.email = email
            existing.password_hash = hash_password(password)
            existing.is_active = True
            db.add(existing)
            db.commit()
            print(f"Updated existing admin user '{username}'.")
        else:
            admin = AdminUser(
                username=username,
                email=email,
                password_hash=hash_password(password),
                role="admin",
                is_active=True,
            )
            db.add(admin)
            db.commit()
            print(f"Created admin user '{username}'.")


def cmd_seed() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_portfolio_data(db)
        print("Portfolio database seeded successfully.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Kewin B Portfolio management CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    p_admin = sub.add_parser("create-admin", help="Provision or rotate an administrator account")
    p_admin.add_argument("--username", default="")
    p_admin.add_argument("--email", default="")
    p_admin.add_argument("--password", default="")

    sub.add_parser("seed", help="Seed verified portfolio data")

    args = parser.parse_args()
    if args.command == "create-admin":
        cmd_create_admin(args)
    elif args.command == "seed":
        cmd_seed()


if __name__ == "__main__":
    main()
