# Single-container production image serving Express API + compiled client/dist
FROM node:20-alpine

WORKDIR /app

# Copy workspace manifests first for dependency caching
COPY package.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/

RUN cd server && npm install --omit=dev --no-audit --no-fund \
 && cd ../client && npm install --no-audit --no-fund

# Copy application source
COPY client ./client
COPY server ./server

# Build frontend static bundle into client/dist/
RUN cd client && npm run build

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/src/server.js"]
