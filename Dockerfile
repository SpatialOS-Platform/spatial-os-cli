# Spatial OS CLI - Dockerfile

FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source
COPY . .

# Build TypeScript (if applicable)
RUN npm run build --if-present

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 cli

USER cli

ENTRYPOINT ["npx", "spatial-os"]
