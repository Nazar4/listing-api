# ---------------------DEV-------------------------
FROM node:22-alpine AS start_dev
WORKDIR /application
RUN apk update && apk add --no-cache python3 g++ make
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
COPY package.json pnpm-lock.yaml ./
COPY dev-entrypoint.sh /usr/local/bin/dev-entrypoint
RUN chmod +x /usr/local/bin/dev-entrypoint
ENTRYPOINT ["dev-entrypoint"]
CMD [ "pnpm", "dev" ]

# ---------------------PROD-------------------------
FROM node:22-alpine AS build
WORKDIR /opt/application
RUN apk update && apk add --no-cache python3 g++ make
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY ./ .
RUN pnpm build

FROM node:22-alpine AS start_prod
WORKDIR /application
RUN apk update && apk add --no-cache python3 g++ make
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /opt/application/dist ./dist
COPY entrypoint.sh /usr/local/bin/entrypoint
RUN chmod +x /usr/local/bin/entrypoint
ENTRYPOINT ["entrypoint"]
EXPOSE 3000
CMD [ "pnpm", "start:prod" ]
