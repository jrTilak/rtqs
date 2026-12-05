# Build from the workspace root: docker build -f apps/nestjs-server/Dockerfile -t rtqs-server .
FROM node:26-bookworm-slim AS workspace
WORKDIR /app
RUN npm install --global pnpm@12.26.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/nestjs-server/package.json ./apps/nestjs-server/
COPY packages/better-auth-better-org/package.json ./packages/better-auth-better-org/

FROM workspace AS build
RUN pnpm --filter @jrtilak/nestjs-server... install --frozen-lockfile
WORKDIR /app/apps/nestjs-server
COPY apps/nestjs-server/nest-cli.json apps/nestjs-server/tsconfig*.json ./
COPY apps/nestjs-server/src ./src
COPY packages/better-auth-better-org/src /app/packages/better-auth-better-org/src
RUN pnpm exec nest build

FROM workspace AS production-deps
RUN pnpm --filter @jrtilak/nestjs-server... install --prod --frozen-lockfile

FROM node:26-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app/apps/nestjs-server
COPY --from=production-deps /app/node_modules /app/node_modules
COPY --from=production-deps /app/packages/better-auth-better-org /app/packages/better-auth-better-org
COPY --from=build /app/packages/better-auth-better-org/src /app/packages/better-auth-better-org/src
COPY --from=production-deps /app/apps/nestjs-server/node_modules ./node_modules
COPY --from=build /app/apps/nestjs-server/package.json ./
COPY --from=build /app/apps/nestjs-server/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
