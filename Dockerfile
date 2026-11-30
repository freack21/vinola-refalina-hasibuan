# Portfolio + CMS: Vite build, then a small Node runtime that serves the site and the API.
# Override NODE_IMAGE (e.g. mirror.gcr.io/library/node:22-alpine) if Docker Hub rate-limits the build server.
ARG NODE_IMAGE=node:22-alpine

FROM ${NODE_IMAGE} AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.js data.json ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3001 \
    DATA_DIR=/app/data \
    TRUST_PROXY="loopback, uniquelocal"
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js data.json ./
COPY scripts ./scripts
COPY --from=build /app/dist ./dist
# The data directory is owned by the unprivileged user so a fresh named volume inherits it.
RUN mkdir -p /app/data && chown node:node /app/data
USER node
EXPOSE 3001
VOLUME ["/app/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3001) + '/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
