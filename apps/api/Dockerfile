# syntax=docker/dockerfile:1
#
# Build context: repository root (`docker build -f apps/api/Dockerfile .`).
#
# pnpm workspace build. The production stage gets the output of
# `pnpm deploy --prod`: a self-contained directory holding the API's
# production dependency graph only (no jest, eslint, nest-cli, ts-jest...).
# The previous npm image copied the whole hoisted dev+prod node_modules
# into production.

# ---- Base ----
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
# Must match "packageManager" in the root package.json.
RUN npm install -g pnpm@12.29.0 && npm cache clean --force

# ---- Build ----
FROM base AS build
WORKDIR /repo
# Lockfile first: `pnpm fetch` fills the store from the lockfile alone, so
# this layer is reused until a dependency changes.
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --frozen-lockfile --offline --filter "@vintage/api..."
RUN pnpm --filter @vintage/shared build \
 && pnpm --filter @vintage/api exec prisma generate \
 && pnpm --filter @vintage/api build
# Production-only, self-contained copy of the API (workspace deps injected).
RUN pnpm --filter @vintage/api deploy --prod /prod/api
# `prisma generate` writes the client into the store location of
# @prisma/client; the deploy dir has its own copy, so generate there too.
# Placeholder URL: generate never connects, prisma.config.ts only needs
# a value to be set.
RUN cd /prod/api && DATABASE_URL=postgresql://build:build@localhost:5432/build \
    node_modules/.bin/prisma generate

# ---- Production ----
FROM node:22-alpine AS production
RUN apk add --no-cache libc6-compat \
 && addgroup --system --gid 1001 vintage \
 && adduser --system --uid 1001 vintage
WORKDIR /app
COPY --from=build --chown=vintage:vintage /prod/api ./

ENV NODE_ENV=production
ENV PORT=3001
EXPOSE 3001

USER vintage

# Fly release_command runs `npx prisma migrate deploy` from /app; the CLI
# is a production dependency so it resolves from ./node_modules/.bin.
CMD ["node", "dist/src/main.js"]
