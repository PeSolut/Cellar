FROM node:20-slim

# Enable pnpm via Corepack
RUN corepack enable

# Repo root inside the container
WORKDIR /app

# Copy workspace metadata first (better cache)
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./

# Copy package manifests (so pnpm can resolve workspace deps)
COPY apps/api/package.json apps/api/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json

# Install deps for the whole workspace
RUN pnpm install --frozen-lockfile

# Copy the rest of the repo
COPY . .

# Default: keep container alive until real start scripts exist
CMD ["node", "-e", "console.log('api container ready'); setInterval(()=>{}, 1<<30)"]
