# Deploy and Host Immich with Railway

Immich is a high-performance, self-hosted photo and video backup solution and a popular open-source alternative to Google Photos. This template runs Immich 3.4 on Railway with its machine-learning service (faces, smart search), PostgreSQL with VectorChord, Valkey and persistent volumes, with the first admin created for you.

## About Hosting Immich

Immich consists of a NestJS server (web app, API, background jobs), a Python machine-learning service, a PostgreSQL database with vector extensions and a Redis-compatible queue. Its mobile apps back up your camera roll automatically. On a fresh install Immich shows a public "create admin" page to the first visitor; this template creates that admin through Immich's own API before the public domain goes live, using the email and generated password from the deploy variables. Photos and videos live on a Railway volume at `/data`; database, queue and model cache have their own volumes.

## Common Use Cases

- Automatic phone photo and video backup for you and your family
- A private Google Photos / iCloud Photos replacement with albums, sharing and maps
- Face recognition and natural-language smart search ("dog on the beach") over your library
- Shared albums and partner sharing without a cloud subscription

## Dependencies for Immich Hosting

- Immich server (web, API, jobs) and Immich machine learning (CPU)
- PostgreSQL 14 with VectorChord (`ghcr.io/immich-app/postgres`)
- Valkey 9 (job queue)

### Deployment Dependencies

- Immich documentation: https://docs.immich.app
- Environment variables: https://docs.immich.app/install/environment-variables
- Source code: https://github.com/immich-app/immich
- Mobile apps: https://immich.app

### Implementation Details

| Service | Image | Role |
|---|---|---|
| Immich | `immich-server:v3.4.2` (+ start wrapper, built from this repo) | Web app, API, jobs; volume `/data` (your library) |
| Immich-ML | `immich-machine-learning:v3.4.2` | Faces, smart search, OCR on CPU; volume `/cache` (models) |
| Postgres | `immich-app/postgres:14-vectorchord0.4.3` | Database with vector search; volume |
| Redis | `valkey/valkey:9` | Job queue; volume |

**First sign-in.** Open the public domain and sign in with `IMMICH_ADMIN_EMAIL` (default `admin@example.com`) and the password from the `IMMICH_ADMIN_PASSWORD` variable on the Immich service. Change the email in Account Settings. Then install the mobile app and enter `https://{your-domain}` as the server URL.

**Passwords.** The admin variables are used only on the first start. An empty or shorter-than-12-character password never creates a weak admin: a random one is used and the log explains how to reset it (`immich-admin reset-admin-password` via `railway ssh`).

**CPU only.** Railway has no GPUs. Machine learning and video transcoding run on the CPU, which is fine for personal libraries; the first import of a large library takes a while. Thread counts are capped at 4 (`OMP_NUM_THREADS`, `MACHINE_LEARNING_REQUEST_THREADS`) because containers see all host cores. Models are downloaded on first use into the `/cache` volume and unloaded after 5 idle minutes.

**Resources and plan.** Idle: server ~400 MB, ML ~150 MB (1-2 GB while a model is loaded), Postgres ~150 MB, Valkey ~10 MB. Use Hobby or Pro; the ML service does not fit Trial's 1 GB while models are loaded. Photos count against the `/data` volume (Hobby 5 GB, Pro larger after resizing).

**Scaling.** Keep one replica of each service (the library volume belongs to the server). Raise the ML thread variables with more vCPU.

**Upgrading.** All images are pinned by digest. Upgrade the server (Dockerfile in this repo) and the ML image to the same new release together, following Immich's release notes; database migrations run at start. Never mix server and ML versions.

### Why Deploy Immich on Railway?

Railway runs the whole Immich stack with HTTPS, private networking and volumes from one click, with the admin already secured, so your photo backup is online in minutes without managing a server. This is a community template, not affiliated with the Immich project or FUTO.
