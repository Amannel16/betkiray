# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY packages/i18n/package*.json ./packages/i18n/
COPY apps/web/package*.json ./apps/web/

RUN npm ci

COPY packages/shared/ ./packages/shared/
COPY packages/i18n/ ./packages/i18n/
COPY apps/web/ ./apps/web/

RUN npm run build:shared
RUN npm run build:i18n
RUN cd apps/web && npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/apps/web/dist ./dist
COPY --from=builder /app/apps/web/seo ./seo
COPY --from=builder /app/apps/web/public/googlecf6e653d0972d669.html ./public/
COPY --from=builder /app/apps/web/src/i18n/locales ./src/i18n/locales
EXPOSE 8080
CMD ["node","seo/server.mjs"]
