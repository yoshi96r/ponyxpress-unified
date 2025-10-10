# PonyXpress Cosmic Production Dockerfile
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies
RUN npm ci && npm cache clean --force

# Copy source code
COPY . .

# Production stage
FROM node:18-alpine AS production

# Install security updates
RUN apk update && apk upgrade && apk add --no-cache curl

# Create app directory
WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S ponyxpress -u 1001 -G nodejs

# Copy from builder
COPY --from=builder --chown=ponyxpress:nodejs /app .

# Switch to non-root user
USER ponyxpress

# Expose ports
EXPOSE 3000 3002 3003 8000 8002 8003

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/api/v1/monitoring/health || exit 1

# Environment
ENV NODE_ENV=production
ENV PORT=3000
ENV USPS_PORT=3002
ENV FAIRFLOW_PORT=3003

# Start application
CMD ["node", "ULTIMATE_PRODUCTION_SERVER.js"]
