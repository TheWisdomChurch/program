# syntax=docker/dockerfile:1.7

# ==============================================================================
# Base Stage
# ==============================================================================
FROM node:20-alpine AS base
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

RUN apk add --no-cache libc6-compat dumb-init

# ==============================================================================
# Stage 1: Dependencies (cached via BuildKit)
# ==============================================================================
FROM base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
  npm ci

# ==============================================================================
# Stage 2: Development Runtime (Hot Reload)
# ==============================================================================
FROM base AS development
ENV NODE_ENV=development
ENV HOSTNAME=0.0.0.0
ENV PORT=3027
ENV WATCHPACK_POLLING=true

COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 3027

ENTRYPOINT ["dumb-init", "--"]
CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0", "-p", "3027"]

# ==============================================================================
# Stage 3: Production Builder
# ==============================================================================
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_API_BASE_URL=https://api.wisdomchurchhq.org/api/v1
ARG NEXT_PUBLIC_WPC_FORM_SLUG=wpc-2027
ARG NEXT_PUBLIC_SITE_URL=https://wpc27.wisdomchurchhq.org
ARG NEXT_PUBLIC_WPC_GIVING_URL=
ARG NEXT_PUBLIC_WPC_SPONSORSHIP_URL=
ARG NEXT_PUBLIC_WPC_LIVESTREAM_URL=

ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_WPC_FORM_SLUG=$NEXT_PUBLIC_WPC_FORM_SLUG
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_WPC_GIVING_URL=$NEXT_PUBLIC_WPC_GIVING_URL
ENV NEXT_PUBLIC_WPC_SPONSORSHIP_URL=$NEXT_PUBLIC_WPC_SPONSORSHIP_URL
ENV NEXT_PUBLIC_WPC_LIVESTREAM_URL=$NEXT_PUBLIC_WPC_LIVESTREAM_URL

RUN npm run build

# ==============================================================================
# Stage 4: Minimal Hardened Production Runtime
# ==============================================================================
FROM base AS production
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3027

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && mkdir -p /app/.data \
  && chown -R nextjs:nodejs /app/.data

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3027

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD node -e "require('http').get('http://127.0.0.1:' + (process.env.PORT || 3027) + '/api/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
