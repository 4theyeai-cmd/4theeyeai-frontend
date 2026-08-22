# مرحله 1: نصب dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# مرحله 2: ساخت برنامه
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* vars are inlined into the client bundle at build time, so
# they must be passed as build args (docker-compose build.args), not just
# runtime environment variables.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_CIP_FLIGHT_SEARCH_BASE_URL
ARG NEXT_PUBLIC_FLIGHT_TYPE
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_CIP_FLIGHT_SEARCH_BASE_URL=$NEXT_PUBLIC_CIP_FLIGHT_SEARCH_BASE_URL \
    NEXT_PUBLIC_FLIGHT_TYPE=$NEXT_PUBLIC_FLIGHT_TYPE
RUN npm run build

# مرحله 3: اجرای برنامه
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["npm", "start"]
