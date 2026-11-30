// Railway readiness helper for Immich.
// 1. Waits until the Immich server answers on loopback.
// 2. If Immich has no admin yet, creates it from the deploy variables
//    (the "first visitor becomes admin" page is never reachable publicly).
// 3. Serves GET /healthz on PORT: 200 while Immich answers /api/server/ping.
'use strict';
const http = require('node:http');

const IMMICH = `http://127.0.0.1:${process.env.IMMICH_PORT || 2283}`;
const PORT = Number(process.env.PORT) || 2284;
const log = (m) => console.log(`[railway-ready] ${m}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(path, init = {}) {
  const res = await fetch(IMMICH + path, { ...init, signal: AbortSignal.timeout(10000) });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, body };
}

async function ping() {
  try { return (await call('/api/server/ping')).status === 200; } catch { return false; }
}

async function bootstrap() {
  const cfg = await call('/api/server/config');
  if (cfg.status !== 200 || !cfg.body) throw new Error(`server config HTTP ${cfg.status}`);
  if (cfg.body.isInitialized) {
    log('Immich already has an admin; IMMICH_ADMIN_* variables are not used again');
    return;
  }
  const email = process.env.RAILWAY_ADMIN_EMAIL;
  const res = await call('/api/auth/admin-sign-up', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: process.env.RAILWAY_ADMIN_PASSWORD, name: process.env.RAILWAY_ADMIN_NAME }),
  });
  if (res.status !== 201 && res.status !== 200) throw new Error(`admin sign-up HTTP ${res.status}`);
  log(`admin ${email} created`);
}

async function main() {
  log('waiting for Immich (database migrations can take a few minutes on the first start)');
  while (!(await ping())) await sleep(2000);
  for (let attempt = 1; ; attempt++) {
    try { await bootstrap(); break; } catch (err) {
      log(`setup attempt ${attempt} failed: ${err.message}`);
      if (attempt >= 30) { log('giving up; staying unhealthy so the domain stays closed'); return; }
      await sleep(5000);
    }
  }
  delete process.env.RAILWAY_ADMIN_PASSWORD;
  http.createServer(async (req, res) => {
    const ok = await ping();
    res.writeHead(ok ? 200 : 503, { 'content-type': 'text/plain' });
    res.end(ok ? 'ok' : 'immich not ready');
  }).listen(PORT, '::', () => log(`readiness on :${PORT}/healthz; Immich is public on its own port`));
}

main().catch((err) => { console.error(err); process.exit(1); });
