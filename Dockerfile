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
RUN npm install --prefix /home/node/.local --global "$(node -p 'require("./package.json").packageManager')" && pnpm install --frozen-lockfile --ignore-scripts
COPY --chown=node:node . .
CMD ["pnpm", "--filter", "@folkledger/web", "exec", "vite", "dev", "--host", "0.0.0.0", "--port", "3000", "--strictPort"]

FROM development AS build
RUN pnpm build:node

FROM base AS production
ENV NODE_ENV=production
COPY --from=build /app/apps/web/dist/node ./apps/web/dist/node
COPY --from=build /app/apps/web/runtime/node.ts ./apps/web/runtime/
COPY --from=build /app/apps/web/scripts/initialize-sqlite.ts ./apps/web/scripts/
COPY --from=build /app/packages/server/package.json ./packages/server/
COPY --from=build /app/packages/server/src/reed-marker.server.ts ./packages/server/src/
RUN mkdir -p node_modules/@folkledger && ln -s ../../packages/server node_modules/@folkledger/server
CMD ["node", "apps/web/runtime/node.ts"]
