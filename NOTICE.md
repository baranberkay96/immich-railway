# NOTICE: Immich template

## Software deployed

| Component | Licence | Source |
|---|---|---|
| Immich server and machine learning v3.4.2 | AGPL-3.0 (© Immich contributors) | official images `ghcr.io/immich-app/immich-server` and `immich-machine-learning`, used unmodified (the server gets a start wrapper on top) |
| Immich PostgreSQL 14 + VectorChord 0.4.3 + pgvecto.rs 0.2.0 | PostgreSQL Licence / AGPL-3.0 / Apache-2.0 | `ghcr.io/immich-app/postgres` (digest from the upstream compose file) |
| Valkey 9 | BSD-3-Clause | official `valkey/valkey` image (digest from the upstream compose file) |

AGPL-3.0: the Immich source for the deployed version is at https://github.com/immich-app/immich/tree/v3.4.2. This template does not modify Immich.

## Written for this template

`services/immich/Dockerfile`, `railway-start.sh`, `railway-ready.js`, `template.json`, `README.md`, `TEMPLATE.md`, this file. MIT, © 2026 the template author.

## Upstream sources checked (2026-11-30, read only; nothing was executed locally)

- `immich-app/immich` v3.4.2: `docker/docker-compose.yml`, `docker/example.env`, `server/Dockerfile`, `server/bin/start.sh`, `server/src/controllers/auth.controller.ts` and `dtos/auth.dto.ts` (admin sign-up), `docs/docs/install/environment-variables.md`.
- GHCR/Docker Hub digests of all images.

## Market templates reviewed

`immich-fixed`, `immich-gphotos-alternative`, `k-RfAP` (Railway marketplace): topology only. Nothing was copied.

## Names and affiliation

Immich is a trademark of FUTO. Community template, not affiliated with or endorsed by FUTO or the Immich project. Icon from homarr-labs/dashboard-icons (Apache-2.0).
