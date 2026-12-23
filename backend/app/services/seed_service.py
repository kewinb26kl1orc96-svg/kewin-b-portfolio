from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models.portfolio import (
    Achievement,
    AdminUser,
    Education,
    Profile,
    Project,
    Skill,
)
from app.services.resume_service import ensure_default_resume_file


def seed_initial_admin_from_env(db: Session) -> AdminUser | None:
    """Provision initial admin strictly from environment variables (never hardcoded production defaults)."""
    settings = get_settings()
    username = settings.ADMIN_INITIAL_USERNAME.strip()
    email = settings.ADMIN_INITIAL_EMAIL.strip()
    password = settings.ADMIN_INITIAL_PASSWORD

    if not (username and email and password):
        return None

    existing = db.scalar(select(AdminUser).where(AdminUser.username == username))
    if existing:
        return existing

    admin = AdminUser(
        username=username,
        email=email,
        password_hash=hash_password(password),
        role="admin",
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


def seed_portfolio_data(db: Session) -> None:
    """Populate database with verified factual data from Kewin B's HTML and repositories if empty."""
    seed_initial_admin_from_env(db)

    profile = db.scalar(select(Profile).limit(1))
    if not profile:
        profile = Profile(
            full_name="Kewin B",
            headline="ECE Student & Creative Learner",
            introduction="Curious about electronics, learning to code and inspired by great stories.",
            biography=(
                "I'm a first-year Electronics and Communication Engineering student at KPR Institute "
                "of Engineering and Technology (KPRIET). I chose ECE because it combines hardware and "
                "software. I love exploring circuits and components, and learning C, where one problem "
                "can be solved in many ways depending on how you think.\n\n"
                "In my free time, I enjoy quiet moments in nature, which keep my mind peaceful, and "
                "stories about adventure, fantasy, motivation and discipline. I'd like to create a "
                "story of my own someday."
            ),
            career_goal="To work in embedded systems or a field that connects engineering with creative interests.",
            hobbies=[
                "Learning Japanese",
                "Animated fantasy films",
                "Nature",
                "Adventure and storytelling",
            ],
            technical_interests=[
                "IoT",
                "Embedded Systems",
                "Robotics",
                "VLSI",
                "Artificial Intelligence",
                "Electronics and Communication",
            ],
            animated_roles=[
                "Exploring circuits",
                "Learning C",
                "Building with ESP and sensors",
                "Embedded Systems & Creative Engineering",
            ],
            email="n27wkewin@gmail.com",
            profile_image="/images/kewin-profile.jpg",
            resume_url="/api/v1/resume/download",
            linkedin_url="https://www.linkedin.com/in/kewin-b-813879457",
            github_url="https://github.com/kewinb26kl1orc96-svg",
            graduation_year=2030,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    if db.scalar(select(Education.id).limit(1)) is None:
        db.add_all(
            [
                Education(
                    institution="KPR Institute of Engineering and Technology (KPRIET)",
                    degree="B.E. Electronics and Communication Engineering",
                    department="Electronics and Communication Engineering",
                    academic_year="First Year",
                    graduation_year=2030,
                    score="Ongoing (Graduating 2030)",
                    description=(
                        "Focusing on circuit exploration, foundational hardware-software integration, "
                        "C programming, and embedded systems."
                    ),
                    display_order=1,
                ),
                Education(
                    institution="Higher Secondary Education",
                    degree="Class 12",
                    department="Science & Mathematics",
                    academic_year="Completed",
                    score="398 / 500 (79.6%)",
                    description="Higher secondary academic milestone.",
                    display_order=2,
                ),
                Education(
                    institution="Secondary Education",
                    degree="Class 10",
                    department="General Studies",
                    academic_year="Completed",
                    score="483 / 500 (96.6%)",
                    description="Strong academic foundation with 96.6% overall marks.",
                    display_order=3,
                ),
            ]
        )
        db.commit()

    if db.scalar(select(Skill.id).limit(1)) is None:
        db.add_all(
            [
                # Programming Skills (no fake proficiency percentages)
                Skill(
                    name="C Programming",
                    category="Programming",
                    description="Core language for problem-solving, embedded logic, and structured engineering thinking.",
                    display_order=1,
                ),
                Skill(
                    name="Functions",
                    category="Programming",
                    description="Modular decomposition and reusable function design in C.",
                    display_order=2,
                ),
                Skill(
                    name="Recursion",
                    category="Programming",
                    description="Recursive problem solving and algorithmic trace reasoning.",
                    display_order=3,
                ),
                Skill(
                    name="Pointers",
                    category="Programming",
                    description="Direct memory addressing and pointer manipulation in C.",
                    display_order=4,
                ),
                # Electronics Knowledge
                Skill(
                    name="Electronics",
                    category="Electronics",
                    description="Hands-on exploration of core circuits, discrete components, and signal behaviour.",
                    display_order=5,
                ),
                Skill(
                    name="Sensors",
                    category="Electronics",
                    description="Interfacing temperature, pressure (FSR), flame, and level sensing elements.",
                    display_order=6,
                ),
                Skill(
                    name="Motors",
                    category="Electronics",
                    description="Actuation fundamentals and motor interfacing experiments.",
                    display_order=7,
                ),
                Skill(
                    name="ESP Boards",
                    category="Electronics",
                    description="Microcontroller programming, GPIO control, ADC reading, and Wi-Fi alerts on ESP hardware.",
                    display_order=8,
                ),
                # Technical Interests
                Skill(
                    name="IoT",
                    category="Technical Interests",
                    description="Connected sensing nodes and real-time environmental monitoring.",
                    display_order=9,
                ),
                Skill(
                    name="Embedded Systems",
                    category="Technical Interests",
                    description="Tight hardware-software integration on microcontrollers.",
                    display_order=10,
                ),
                Skill(
                    name="Robotics",
                    category="Technical Interests",
                    description="Combining sensors, actuators, and embedded control loops.",
                    display_order=11,
                ),
                Skill(
                    name="VLSI",
                    category="Technical Interests",
                    description="Exploring integrated circuit design and digital architecture.",
                    display_order=12,
                ),
                Skill(
                    name="Artificial Intelligence",
                    category="Technical Interests",
                    description="Intelligent systems and future edge-AI integration.",
                    display_order=13,
                ),
                Skill(
                    name="Electronics and Communication",
                    category="Technical Interests",
                    description="Core ECE domain bridging signal communication and hardware design.",
                    display_order=14,
                ),
            ]
        )
        db.commit()

    if db.scalar(select(Project.id).limit(1)) is None:
        db.add_all(
            [
                Project(
                    title="Smart Sole for Diabetic Patients",
                    slug="smart-sole-for-diabetic-patients",
                    description="A smart shoe sole for people with diabetes, built using an ESP board and sensors.",
                    detailed_description=(
                        "An intelligent diabetic foot early-warning and monitoring prototype built using an ESP32 "
                        "microcontroller, a DS18B20 temperature sensor (OneWire/DallasTemperature on GPIO 4), "
                        "and a Force Sensitive Resistor (FSR on GPIO 34 with 10-sample averaging).\n\n"
                        "The firmware continuously monitors foot temperature and pressure readings against threshold "
                        "limits, drives immediate local alerts through LEDs (GPIO 25/26) and a buzzer (GPIO 18), "
                        "and sends Wi-Fi SMTP email alerts via ESP_Mail_Client after sustained threshold triggers "
                        "with a built-in alert cooldown."
                    ),
                    technologies=[
                        "ESP32",
                        "C / Arduino",
                        "DS18B20 Sensor",
                        "Force Sensitive Resistor (FSR)",
                        "Wi-Fi SMTP",
                    ],
                    github_url="https://github.com/kewinb26kl1orc96-svg/intelligent-diabetic-foot-early-warning-and-monitoring-system",
                    project_status="Hardware Prototype",
                    featured=True,
                    display_order=1,
                ),
                Project(
                    title="Fire and Smoke Sensor",
                    slug="fire-and-smoke-sensor",
                    description="A sensor project for detecting fire and smoke.",
                    detailed_description=(
                        "An embedded hazard-detection project engineered to detect fire and smoke conditions "
                        "and trigger immediate local warnings.\n\n"
                        "Based on the published microcontroller sketch, the system reads a digital flame sensor "
                        "input (pin 2) at regular polling intervals, activates an alert buzzer (pin 9) and "
                        "indicator LED (pin 8) when fire is detected, and streams live status messages over "
                        "serial telemetry at 9600 baud."
                    ),
                    technologies=[
                        "Flame Sensor",
                        "Embedded C / Arduino",
                        "Buzzer & LED Alert",
                        "Serial Monitor",
                    ],
                    github_url="https://github.com/kewinb26kl1orc96-svg/smart-fire-alaram",
                    project_status="Completed Project",
                    featured=True,
                    display_order=2,
                ),
                Project(
                    title="Water Level Indicator",
                    slug="water-level-indicator",
                    description="A project that indicates the level of water.",
                    detailed_description=(
                        "A practical electronics indicator circuit built to sense and display water levels, "
                        "demonstrating foundational sensing, signal threshold detection, and clear visual feedback."
                    ),
                    technologies=[
                        "Electronics",
                        "Sensors",
                        "Circuit Design",
                    ],
                    project_status="Completed Project",
                    featured=True,
                    display_order=3,
                ),
            ]
        )
        db.commit()

    if db.scalar(select(Achievement.id).limit(1)) is None:
        db.add_all(
            [
                Achievement(
                    title="Fusion Hardware Hackathon",
                    description="Participant at the Fusion Hardware Hackathon held at KPR Institute of Engineering and Technology (KPR).",
                    category="Hackathon",
                    achievement_date="KPRIET",
                    display_order=1,
                ),
                Achievement(
                    title="Drawing Competitions",
                    description="Participant in drawing competitions, expressing visual storytelling alongside technical learning.",
                    category="Creative & Design",
                    achievement_date="Extracurricular",
                    display_order=2,
                ),
            ]
        )
        db.commit()

    # Ensure a factual PDF resume exists for download until replaced by admin
    education_rows = db.scalars(select(Education).order_by(Education.display_order)).all()
    skill_rows = db.scalars(select(Skill).order_by(Skill.display_order)).all()
    project_rows = db.scalars(select(Project).order_by(Project.display_order)).all()
    achievement_rows = db.scalars(select(Achievement).order_by(Achievement.display_order)).all()
    ensure_default_resume_file(db, profile, education_rows, skill_rows, project_rows, achievement_rows)
