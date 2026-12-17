# ---------- Base ----------
FROM node:22-alpine AS base

RUN corepack enable && corepack prepare pnpm@11 --activate

WORKDIR /app

# ---------- Dependencies ----------
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---------- Build ----------
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN pnpm build

# ---------- Production ----------
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy built app
COPY --from=builder /app ./

# Create logs directory
RUN mkdir -p /logs/IAM

# Install netcat for DB wait
RUN apk add --no-cache netcat-openbsd

EXPOSE 3000

# ── Deployment CMD variants ───────────────────────────────
# Only ONE of the four CMD lines below should be uncommented when building.
# Docker only honors the last CMD instruction in the file, so comment out
# the others before you build/deploy.

# 1) First deployment — wait for DB, run migrations, seed all initial data, start app
# CMD ["sh", "-c", "until nc -z iam-postgres 5432; do echo 'Waiting for DB...'; sleep 2; done; pnpm prisma migrate deploy && pnpm run seed:admin && pnpm run seed:patient-menu && pnpm run seed:doctor-menu && pnpm run seed:telemedicine-app-admin-menu && pnpm start"]

# 2) Redeploy, no DB schema changes — wait for DB, start app only
# CMD ["sh", "-c", "until nc -z iam-postgres 5432; do echo 'Waiting for DB...'; sleep 2; done; pnpm start"]

# 3) Redeploy, DB schema changed — wait for DB, apply pending migrations, start app (no reseed)
# CMD ["sh", "-c", "until nc -z iam-postgres 5432; do echo 'Waiting for DB...'; sleep 2; done; pnpm prisma migrate deploy && pnpm start"]

# 4) Redeploy + run the Administration and Front Office menu seeds (idempotent, safe to repeat) — wait for DB, seed, start app
CMD ["sh", "-c", "until nc -z iam-postgres 5432; do echo 'Waiting for DB...'; sleep 2; done; pnpm run seed:administration-menu && pnpm run seed:front-office-menu && pnpm start"]
