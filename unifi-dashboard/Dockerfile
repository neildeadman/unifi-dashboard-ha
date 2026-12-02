FROM ghcr.io/neildeadman/unifi-dashboard:latest

USER root
COPY entrypoint.mjs /app/entrypoint.mjs

ENV DATA_DIR=/data \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_ENV=production

CMD ["node", "/app/entrypoint.mjs"]
