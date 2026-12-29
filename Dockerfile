FROM debian:13-slim AS build-frontend

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git \
    && rm -rf /var/lib/apt/lists/*

RUN curl --proto '=https' --tlsv1.2 -sSf -L https://install.determinate.systems/nix \
    | sh -s -- install linux --extra-conf "sandbox = false" --init none --no-confirm
ENV PATH="${PATH}:/nix/var/nix/profiles/default/bin"

WORKDIR /app

COPY flake.nix mise.toml ./
COPY frontend/package.json frontend/bun.lock ./frontend/
COPY frontend/scripts ./frontend/scripts
COPY public/ ./public
COPY content/ ./content
COPY frontend/tsconfig.json frontend/vite.config.ts ./frontend/
COPY frontend/src ./frontend/src

RUN nix develop --impure --no-write-lock-file --command sh -c 'mise trust && mise run build:frontend'


FROM rust:1-alpine AS build-backend

RUN apk add --no-cache musl-dev
WORKDIR /app
COPY backend/Cargo.toml backend/Cargo.lock ./
COPY backend/src ./src
RUN cargo build --release


FROM rust:1-alpine AS run

WORKDIR /app

# Frontend static output
COPY --from=build-frontend /app/frontend/dist ./frontend/dist

# Rust binary
COPY --from=build-backend /app/target/release/backend /usr/local/bin/backend

# Data dir for likes.json and contact requests
RUN mkdir -p /data

ENV FRONTEND_DIST=/app/frontend/dist
ENV PORT=4321
ENV DB_PATH=/data/likes.json
ENV REQUESTS_PATH=/data/requests.json
ENV ALLOWED_ORIGIN=*

EXPOSE 4321

CMD ["/usr/local/bin/backend"]
