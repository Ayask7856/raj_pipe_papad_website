FROM node:22-alpine AS base

# Set working directory
WORKDIR /app

# Install dependencies (cached unless package files change)
COPY package*.json ./
RUN npm ci --only=production

# Copy application source code
COPY . .

# Ensure data directory exists and set permissions
RUN mkdir -p data public/uploads && chown -R node:node /app

# Run as non-root node user for container security
USER node

# Expose default port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/health || exit 1

# Production startup
CMD ["node", "server/index.js"]
