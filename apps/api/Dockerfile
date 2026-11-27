# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY packages/i18n/package*.json ./packages/i18n/
COPY apps/api/package*.json ./apps/api/

RUN npm ci

COPY packages/shared/ ./packages/shared/
COPY packages/i18n/ ./packages/i18n/
COPY apps/api/ ./apps/api/

# Build shared packages and API
RUN npm run build:shared
RUN npm run build:i18n
RUN cd apps/api && npx prisma generate && npm run build

# Stage 2: Runner
FROM node:20-alpine AS runner

WORKDIR /app

RUN apk add --no-cache openssl libc6-compat

ENV NODE_ENV=production

COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY packages/i18n/package*.json ./packages/i18n/
COPY apps/api/package*.json ./apps/api/

RUN npm ci --omit=dev

COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/i18n/dist ./packages/i18n/dist
COPY --from=builder /app/packages/i18n/src/locales ./packages/i18n/dist/locales
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/node_modules/.prisma ./apps/api/node_modules/.prisma

WORKDIR /app/apps/api

EXPOSE 4000

CMD ["node", "dist/server.js"]

