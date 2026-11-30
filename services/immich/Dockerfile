# Immich server for Railway: the official image plus a start wrapper that
# creates the first admin privately before the healthcheck (and with it the
# public domain) goes live.
FROM ghcr.io/immich-app/immich-server:v3.4.2@sha256:fc880c1bf665b4aab1e74c15e56ab871225989cd546536e6b77e771869af06bd

COPY --chmod=0755 railway-start.sh /usr/local/bin/railway-start.sh
COPY --chmod=0644 railway-ready.js /usr/local/lib/railway-ready.js
RUN bash -n /usr/local/bin/railway-start.sh && node --check /usr/local/lib/railway-ready.js

ENTRYPOINT ["tini", "--", "/usr/local/bin/railway-start.sh"]
CMD []
