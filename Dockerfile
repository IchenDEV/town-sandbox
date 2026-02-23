FROM oven/bun:1 AS build

WORKDIR /app

# Install dependencies first (layer caching)
COPY package.json bun.lock ./
COPY packages/api-types/package.json packages/api-types/
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
COPY apps/cli/package.json apps/cli/
RUN bun install --frozen-lockfile

# Copy source and build
COPY . .
RUN bun run build

# Copy frontend output to where backend expects it (./dist/client relative to apps/backend)
RUN cp -r apps/dist/client apps/backend/dist/client

# --- Runtime ---
FROM oven/bun:1-slim

WORKDIR /app

# Copy built backend (includes dist/client from frontend)
COPY --from=build /app/apps/backend /app/apps/backend
COPY --from=build /app/packages /app/packages
COPY --from=build /app/apps/backend/src/utils/locales /app/apps/backend/dist/utils/locales

# Copy dependencies - need all workspace node_modules
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/apps/backend/node_modules /app/apps/backend/node_modules
COPY --from=build /app/packages/api-types/node_modules /app/packages/api-types/node_modules
COPY --from=build /app/package.json /app/package.json
COPY --from=build /app/apps/backend/package.json /app/apps/backend/package.json
COPY --from=build /app/bun.lock /app/bun.lock

# Run from backend directory
WORKDIR /app/apps/backend

# Security: run as non-root user (bun-slim doesn't have adduser, skip for now)
# RUN addgroup --system --gid 1001 appgroup && \
#     adduser --system --uid 1001 --ingroup appgroup appuser
# USER appuser

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun --eval "fetch('http://localhost:3000/trpc/world.getTime').then(r => r.ok ? process.exit(0) : process.exit(1)).catch(() => process.exit(1))"

ENV NODE_ENV=production
EXPOSE 3000

CMD ["bun", "run", "dist/index.js"]
