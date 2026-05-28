FROM node:18-alpine AS builder

WORKDIR /app

# Copy root configurations
COPY package.json package-lock.json tsconfig.json ./

# Copy packages
COPY packages/shared ./packages/shared
COPY apps/backend ./apps/backend

# Install dependencies (workspaces support)
RUN npm ci

# Generate Prisma Client
WORKDIR /app/apps/backend
RUN npx prisma generate

# Build the backend and shared package
WORKDIR /app
RUN npm run build -w packages/shared
RUN npm run build -w apps/backend

# Production image
FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared ./packages/shared
COPY --from=builder /app/apps/backend/package.json ./apps/backend/
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma

WORKDIR /app/apps/backend

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["npm", "start"]
