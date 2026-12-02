# POPULI — Smart Voting System using Face Recognition

POPULI is a campus e-voting system built to run secure, auditable elections with
face-recognition and biometric verification.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend API | Python 3.12, FastAPI, SQLAlchemy (async), Alembic |
| Database | PostgreSQL 18 |
| Cache / temporary tokens | Redis 7 |
| Auth & verification | JWT, Argon2, face recognition & liveness check |
| Containerization | Docker & Docker Compose |

## Project Structure

```text
.
├── src/                     # Next.js frontend
│   ├── app/                 # App Router pages (landing, login, voter/verify)
│   └── components/          # Shared UI components
├── backend/                 # FastAPI service
│   ├── app/                 # api/, core/, models/, schemas/, services/
│   ├── alembic/             # Async Alembic environment
│   ├── tests/               # Pytest suite
│   ├── scripts/             # Smoke / DB check helpers
│   ├── seed.py              # Seed data
│   └── requirements.txt
├── database/
│   └── migrations/          # SQL migrations run by Docker Compose
├── docs/
│   ├── prd.md               # Product Requirements Document
│   ├── api-contract.md      # API contract (frontend ↔ backend ↔ AI service)
│   └── LOG_PENGERJAAN.md    # Development log
├── Dockerfile               # Frontend image
├── docker-compose.yml       # Full local stack
└── README.md
```

## Prerequisites

* Git
* Docker Desktop

Verify the installations:

```cmd
git --version
docker --version
docker compose version
```

## Getting Started (Docker)

Clone the repository and enter the project directory:

```cmd
git clone https://github.com/codimz/POPULI-Smart-Voting-System-using-Face-Recognition-.git
cd POPULI-Smart-Voting-System-using-Face-Recognition-
```

Create the backend environment file:

```cmd
copy backend\.env.example backend\.env
```

Start the full stack:

```cmd
docker compose up --build
```

After the containers are ready, open:

* Frontend — http://localhost:3000
* Backend API — http://localhost:8000
* API docs (Swagger) — http://localhost:8000/docs

The first build may take some time because Docker needs to install dependencies
and build the Next.js application.

## Services

| Service | Container | Port | Purpose |
| --- | --- | ---: | --- |
| Frontend | `populi-frontend` | `3000` | Next.js application |
| Backend | `populi-backend` | `8000` | FastAPI application |
| PostgreSQL | `populi-postgres` | `5432` | Application database |
| Redis | `populi-redis` | `6379` | Cache & temporary tokens |

## Running Locally Without Docker

Frontend:

```cmd
npm install
npm run dev
```

Backend (from `backend/`, with PostgreSQL and Redis already running):

```cmd
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Run the backend tests:

```cmd
pytest
```

## PostgreSQL Development Connection

```text
Host:     localhost
Port:     5432
Database: voting_system
Username: populi
Password: populi_dev_password
```

These credentials are for the local development environment only and must not be
used as production credentials.

Access PostgreSQL from inside the container:

```cmd
docker exec -it populi-postgres psql -U populi -d voting_system
```

## Database Migration

The schema lives in `database/migrations/` and is applied automatically the first
time the PostgreSQL volume is created:

* `001_initial_schema.sql`
* `002_model_alignment.sql`
* `003_role_and_receipt.sql`

> **Important:** initialization scripts only run when the database volume is
> created for the first time. If the volume already exists, changing a migration
> will not re-run it. Use `docker compose down -v` to recreate the database (this
> deletes local data).

## Common Docker Commands

```cmd
docker compose ps                 # list running containers
docker compose logs -f backend    # follow backend logs
docker compose logs -f frontend   # follow frontend logs
docker compose down               # stop the environment
docker compose down -v            # stop and remove the database volume
```

## Configuration

Frontend uses `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`).

Backend configuration is read from `backend/.env`; see
`backend/.env.example` for every available variable (database, Redis, JWT,
rate limits, biometric thresholds, voting tokens).

## Documentation

* [`docs/prd.md`](docs/prd.md) — product requirements
* [`docs/api-contract.md`](docs/api-contract.md) — API contract
* [`docs/LOG_PENGERJAAN.md`](docs/LOG_PENGERJAAN.md) — development log
* [`AGENTS.md`](AGENTS.md) — agent / contributor conventions
