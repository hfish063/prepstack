# PrepStack

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) ![FastAPI](https://img.shields.io/badge/fastapi-%23009688.svg?style=for-the-badge&logo=fastapi&logoColor=white) ![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white) ![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)

## About

Many computer science students face significant hurdles entering the job market because academic coursework rarely replicates the high-pressure, nuanced environment of technical interviews. This application aims to bridge that gap by providing a full-fledged, real-time interview simulation that evaluates both programmatic problem-solving and critical communication skills, moving far beyond the scope of a standard "chatbot".

See [examples](./examples/) for an overview of core features.

## Architecture

This is a mono-repo with three parts:

- **`web/`** — React (Vite) app, using [Clerk](https://clerk.com) for authentication.
- **`backend/`** — FastAPI app, using SQLModel + Alembic on Postgres for persistence, Clerk for auth verification, and the OpenAI API for interview generation and evaluation.
- **`judge0/`** — Docker Compose config for a self-hosted [Judge0](https://github.com/judge0/judge0) instance, which executes candidate code.

The frontend talks to the backend's `/api` routes; the backend talks to Postgres, OpenAI, and Judge0.

## Prerequisites

- Python 3.14+
- Node.js 20+
- Docker (for Postgres and Judge0)
- A [Clerk](https://clerk.com) account and application
- An [OpenAI](https://platform.openai.com) API key

## Setup

Clone the repository. All commands below are run from the repository root.

```bash
git clone https://github.com/hfish063/prepstack.git
cd prepstack
```

### 1. Database

Start a local Postgres instance:

```bash
docker run --name prepstack -e POSTGRES_PASSWORD=password -e POSTGRES_DB=prepstack -p 5432:5432 -d postgres
```

### 2. Judge0

Before starting Judge0, open `judge0/judge0.conf` and replace `REDIS_PASSWORD` and `POSTGRES_PASSWORD` with your own values.

```bash
cd judge0
docker compose up -d
```

Judge0 listens on `http://localhost:2358`. It runs sandboxed code in privileged containers, so don't expose this port publicly.

> Judge0 requires cgroup v1. On recent Linux distributions you may need to boot with `systemd.unified_cgroup_hierarchy=0`.

### 3. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env`:

| Variable           | Description                                                                   |
| ------------------ | ----------------------------------------------------------------------------- |
| `DATABASE_URL`     | Postgres connection string (defaults match the `docker run` command above)    |
| `JUDGE0_URL`       | URL of your Judge0 instance (default `http://localhost:2358`)                 |
| `FRONTEND_URL`     | Origin the web app is served from; used for CORS and Clerk authorized parties |
| `CLERK_SECRET_KEY` | From your Clerk dashboard                                                     |
| `OPENAI_API_KEY`   | From your OpenAI account                                                      |
| `OPENAI_MODEL`     | OpenAI model used for generation and evaluation (default `gpt-6-luna`)        |
| `LOG_LEVEL`        | `INFO`, `WARN`, or `ERROR`                                                    |

Apply the database migrations, then seed the programming languages and coding problems:

```bash
alembic upgrade head
python -m app.cli seed
```

Seeding is idempotent: existing languages and problems are skipped.

### 4. Frontend

```bash
cd web
npm install
cp .env.example .env.local
```

Edit `web/.env.local`:

| Variable                     | Description                                          |
| ---------------------------- | ---------------------------------------------------- |
| `VITE_CLERK_PUBLISHABLE_KEY` | From your Clerk dashboard                            |
| `VITE_API_BASE_URL`          | URL of the backend (default `http://localhost:8000`) |

## Running the Application

From `backend/` (with the virtualenv activated):

```bash
fastapi dev app/main.py
```

From `web/`:

```bash
npm run dev
```

The frontend runs at `http://localhost:3000` and the backend API at `http://localhost:8000`.

## Deploying

- Serve the backend with `fastapi run app/main.py` (or `uvicorn app.main:app --host 0.0.0.0`).
- Build the frontend with `npm run build` (the build regenerates the API client from `http://localhost:8000/openapi.json`, so the backend must be running) and serve `web/dist/` from any static host. Configure it to fall back to `index.html` so client-side routes work.
- Set `FRONTEND_URL` in `backend/.env` to the origin the frontend is served from, and `VITE_API_BASE_URL` to the public backend URL **before** building the frontend.
- In your Clerk dashboard, add your production domain and set the sign-in and sign-up URLs to `/auth/sign-in` and `/auth/sign-up`.

## Roadmap

Planned features for the PrepStack platform.

1. Migrate to session based user management and authentication.
2. Support additional programming languages.
3. Support API key management from the web interface.
4. Add the option to choose LLM models for practice interviews.
5. Voice based interview functionality.
6. Bundled Docker image for streamlined self-hosting.
