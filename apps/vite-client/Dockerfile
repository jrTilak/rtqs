# Build with the workspace root as the Docker context.
FROM node:26-bookworm-slim
WORKDIR /app
RUN npm install --global pnpm@12.26.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/vite-client/package.json ./apps/vite-client/
COPY packages/better-auth-better-org/package.json ./packages/better-auth-better-org/
RUN pnpm --filter @rtqs/vite-client... install --frozen-lockfile \
    && chown -R node:node /app/apps/vite-client
COPY packages/better-auth-better-org/src ./packages/better-auth-better-org/src
WORKDIR /app/apps/vite-client
COPY --chown=node:node apps/vite-client/index.html apps/vite-client/vite.config.ts apps/vite-client/tsconfig*.json ./
COPY --chown=node:node apps/vite-client/public ./public
COPY --chown=node:node apps/vite-client/src ./src
USER node
EXPOSE 5173
CMD ["pnpm", "exec", "vite", "--host", "0.0.0.0"]
