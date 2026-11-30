# Immich 3.4 Photo & Video Backup: Railway template spec

## Listing

| Field | Value |
|---|---|
| Name | **Immich 3.4 Photo & Video Backup** |
| Description | Self-hosted Google Photos alternative with face and smart search. (65 chars) |
| Category | Other |
| Icon | `https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/immich.svg` |
| Repo | `baranberkay96/immich-railway` |

## Base market templates (checked 2026-11-30)

| Code | Deploys | Stack | Problems |
|---|---|---|---|
| `k-RfAP` | 103 | server+ML v1.106.3, bitnami/redis, pgvector pg16 | very old Immich, pgvector instead of VectorChord, open admin sign-up |
| `immich-fixed` | 68 | imagegenius `noml` all-in-one + Postgres | no ML (no faces/smart search), third-party image |
| `immich-gphotos-alternative` | 9 | `:release` tags, valkey 9 | floating tags, open admin sign-up |

## Improvements over market templates

1. **First admin created privately** through Immich's API before the healthcheck passes (STANDARD 8.37/8.41): the public "first visitor becomes admin" page is never reachable. Bad passwords lock the admin, never fail the deploy (8.29).
2. Current Immich v3.4.2, server and ML pinned by digest; Postgres/Valkey digests exactly as in upstream `docker-compose.yml` v3.4.2 (VectorChord 0.4.3).
3. ML threads capped (`OMP_NUM_THREADS`, `MACHINE_LEARNING_REQUEST_THREADS` = 4; STANDARD 8.15), model TTL to free RAM, ML on `::`.
4. Volumes for library, model cache, database and queue; Postgres `PGDATA` in a subfolder, 128 MiB shm as upstream.

## Pinned versions

| Service | Source | Version |
|---|---|---|
| Immich | `immich-server:v3.4.2@sha256:fc880c1b…06bd` + wrapper | v3.4.2 (2026-11-18) |
| Immich-ML | `immich-machine-learning:v3.4.2@sha256:73940574…ae91` | v3.4.2 |
| Postgres | `immich-app/postgres:14-vectorchord0.4.3-pgvectors0.2.0@sha256:bcf63357…1c23` | upstream compose |
| Redis | `valkey/valkey:9@sha256:418652cf…9dfd` | upstream compose |

## Services

- **Immich** (repo build): `railway-start.sh` validates variables, starts `start.sh` and `railway-ready.js`. The helper waits for `/api/server/ping` on loopback, calls `/api/auth/admin-sign-up` if `isInitialized` is false, then serves the healthcheck on `PORT=2284` (`/healthz`, 200 while Immich pings). Public `targetPort` 2283. Volume `/data`. Restart ALWAYS, healthcheck timeout 1200 s (first-start migrations).
- **Immich-ML**: official image, `/ping` healthcheck on 3003, volume `/cache`, private.
- **Postgres**: Immich's Postgres image, volume `/var/lib/postgresql/data` (`PGDATA=…/pgdata`), private.
- **Redis**: Valkey 9 with a generated password, volume `/data`, private.

## Resource estimate

Measured on the test deploy (2026-11-30, after one upload and one smart search; Railway's graph includes page cache): Immich 1.6 GB, Immich-ML 0.35 GB idle → 1.0 GB with the CLIP model loaded (unloaded after 5 min), Postgres 0.5-0.7 GB, Valkey 0.02 GB.

| Service | Idle RAM | Typical RAM | CPU |
|---|---|---|---|
| Immich | 0.6-1.6 GB | 1-2 GB during imports | bursts during thumbnailing/transcoding |
| Immich-ML | 0.35 GB | 1-2 GB while models are loaded | bursts (up to 4 threads) |
| Postgres | 0.5 GB | 0.5-1 GB | low |
| Redis | 0.02 GB | 0.05 GB | low |

Estimated cost: idle ≈ $25-30/month RAM + volumes; typical ≈ $30-50/month. Minimum plan: **Hobby** (ML and server exceed Trial's 1 GB per service under load).

## Verification checklist

- [x] All 4 services SUCCESS; healthcheck `/healthz` on 2284.
- [x] `/api/server/config` → `isInitialized: true` right after deploy; a second `admin-sign-up` → 400.
- [x] Wrong password → 401; generated admin credentials → 201.
- [x] Uploaded a JPEG via `/api/assets` (201), statistics show 1 photo; smart search 200 (ML loaded `ViT-B-32__openai` on CPU).
- [x] `IMMICH_ADMIN_PASSWORD=abc` on an existing install (8.29): redeploy SUCCESS, admin unchanged.
- [ ] Post-publish deploy by the real template id: not run (publishing blocked by the workspace's live-template limit).

## Open questions

- Railway's memory graph counts page cache; real idle RSS of the server is likely lower than 1.6 GB.
- Face detection and OCR models download from Hugging Face on first use (unauthenticated rate limits apply).
