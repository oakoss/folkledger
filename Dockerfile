FROM node:26.15.1-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214 AS base
WORKDIR /app
RUN mkdir /data && chown node:node /data /app
ENV FOLKLEDGER_MODE=fictional FOLKLEDGER_SQLITE_PATH=/data/reed.sqlite
USER node

FROM base AS development
ENV PATH=/home/node/.local/bin:$PATH TURBO_TELEMETRY_DISABLED=1
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml .nvmrc ./
COPY --chown=node:node apps/web/package.json apps/web/
COPY --chown=node:node packages/core/package.json packages/core/
COPY --chown=node:node packages/contracts/package.json packages/contracts/
COPY --chown=node:node packages/server/package.json packages/server/
COPY --chown=node:node packages/database/package.json packages/database/
RUN npm install --prefix /home/node/.local --global "$(node -p 'require("./package.json").packageManager')" && pnpm install --frozen-lockfile --ignore-scripts
COPY --chown=node:node . .
CMD ["pnpm", "--filter", "@folkledger/web", "exec", "vite", "dev", "--host", "0.0.0.0", "--port", "3000", "--strictPort"]

FROM development AS build
RUN pnpm build:node
RUN mkdir -p runtime/node_modules/@folkledger && ln -s ../../packages/database runtime/node_modules/@folkledger/database && cp -RL packages/database/node_modules/drizzle-orm runtime/node_modules/drizzle-orm

FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:1999add58ac3e8267655ac284abb7a518edd4bc39c2d41fa77beb50844421661 AS production
WORKDIR /app
ENV NODE_ENV=production FOLKLEDGER_MODE=fictional FOLKLEDGER_SQLITE_PATH=/data/reed.sqlite
USER 1000:1000
COPY --from=build --chown=1000:1000 /data /data
COPY --from=build /app/apps/web/.output ./.output
COPY --from=build /app/runtime/node_modules ./node_modules
COPY --from=build /app/apps/web/scripts/migrate-sqlite.ts ./apps/web/scripts/
COPY --from=build /app/packages/database/drizzle ./packages/database/drizzle
COPY --from=build /app/packages/database/package.json ./packages/database/
COPY --from=build /app/packages/database/src/migrations/deployment.ts /app/packages/database/src/migrations/readiness.ts ./packages/database/src/migrations/
CMD [".output/server/index.mjs"]
