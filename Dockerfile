# syntax=docker/dockerfile:1.7

FROM node:20-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Stage 1: Install dependencies
FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: Build Next.js standalone bundle
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_API_BASE_URL=https://api.wisdomchurchhq.org/api/v1
ARG NEXT_PUBLIC_WPC_FORM_SLUG=wpc-2027
ARG NEXT_PUBLIC_SITE_URL=https://wpc27.wisdomchurchhq.org
ARG NEXT_PUBLIC_WPC_GIVING_URL=
ARG NEXT_PUBLIC_WPC_SPONSORSHIP_URL=

ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_WPC_FORM_SLUG=$NEXT_PUBLIC_WPC_FORM_SLUG
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_WPC_GIVING_URL=$NEXT_PUBLIC_WPC_GIVING_URL
ENV NEXT_PUBLIC_WPC_SPONSORSHIP_URL=$NEXT_PUBLIC_WPC_SPONSORSHIP_URL

RUN npm run build

# Stage 3: Minimal production runtime
FROM node:20-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3027

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3027

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD node -e "require('http').get('http://127.0.0.1:' + (process.env.PORT || 3027), (r) => process.exit(r.statusCode < 500 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "server.js"]
