# Dev:     docker build --target dev -t lintas-fe:dev .
# Prod:    docker build --target serve -t lintas-fe .

FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.7.0 --activate
ENV HUSKY=0

FROM base AS dev
COPY package.json pnpm-lock.yaml .npmrc pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
EXPOSE 4200
CMD ["pnpm", "run", "start:lan"]

FROM base AS builder
ENV NODE_OPTIONS=--max-old-space-size=4096
COPY package.json pnpm-lock.yaml .npmrc pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build:prod

FROM nginx:1.27-alpine AS serve
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/lintas-fe/browser /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
