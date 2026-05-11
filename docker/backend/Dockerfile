# ==============================================
# MYND Model Arena - Backend Dockerfile
# Production-optimized multi-stage build
# ==============================================

# Builder stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/backend/package.json ./packages/backend/

# Install dependencies
RUN npm ci

# Copy source code
COPY packages/shared ./packages/shared
COPY packages/backend ./packages/backend

# Build shared package first
RUN cd packages/shared && npm run build

# Build backend
RUN cd packages/backend && npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache curl

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S mynd -u 1001

# Copy built assets from builder
COPY --from=builder --chown=mynd:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=mynd:nodejs /app/packages/shared ./packages/shared
COPY --from=builder --chown=mynd:nodejs /app/packages/backend/dist ./packages/backend/dist
COPY --from=builder --chown=mynd:nodejs /app/packages/backend/package.json ./packages/backend/

# Switch to non-root user
USER mynd

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Expose port
EXPOSE 3001

# Start application
WORKDIR /app/packages/backend
CMD ["node", "dist/server.js"]
