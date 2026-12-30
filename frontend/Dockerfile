FROM node:24-bookworm-slim
WORKDIR /srv
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile
COPY apps/web apps/web
COPY packages packages
ARG API_ORIGIN=http://api:8000
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build && chown -R node:node apps/web/.next
USER node
WORKDIR /srv/apps/web
CMD ["node","../../node_modules/next/dist/bin/next","start","--hostname","0.0.0.0"]