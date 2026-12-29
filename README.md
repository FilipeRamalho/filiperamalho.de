# filiperamalho.de

[![Release Image](https://github.com/FilipeRamalho/filiperamalho.de/actions/workflows/publish.yml/badge.svg)](https://github.com/FilipeRamalho/filiperamalho.de/actions/workflows/publish.yml)

This is the repo of [filiperamalho.de](https://filiperamalho.de).

The main site lives in `frontend/` and uses minista for static site generation, React for server rendering, and Preact for browser islands. The Vision webapp lives independently in `vision/` with its own Vite build and Preact runtime. The Rust backend in `backend/` provides the API and serves the main site. Vision does not have a production server yet.

## Quick start

Install [Mise](https://mise.jdx.dev/), then start all three development servers from the repository root:

```sh
mise run dev
```

Mise starts the Rust backend on port `3001`, the minista frontend on port `5173`, and the independent Vision webapp on port `5174`. The backend task builds the Rust project, so Cargo downloads the Rust dependencies. Both web tasks install their own Bun dependencies and proxy `/api` requests to the backend. Vision is accessed directly at `http://localhost:5174/vision/`, not through the minista server.

Set `DEV_API_PORT`, `DEV_FRONTEND_PORT`, and `DEV_VISION_PORT` to override the default ports.

To run individual services:

```sh
mise run dev:backend
mise run dev:frontend
mise run dev:vision
```

## Project layout

- `backend/` — Rust API, persistence, and main-site production hosting.
- `frontend/` — minista routes, React components, Preact browser islands, and main-site dependencies.
- `vision/` — the independent Vision webapp, Vite config, components, PDF export, and dependencies.
- `content/` — MDX and other site content.
- `public/` — public assets and downloaded playlist covers.

## Production build

Build the main site and Rust backend from the repository root with Mise:

```sh
mise run build
```

To build only the main site or backend, use `cd frontend && bun run build` or `cd backend && cargo build --release`.

The Vision webapp also has an independent static build:

```sh
mise run build:vision
```

This emits `vision/dist`. No Vision production server or Docker hosting is included yet.

## Optional Nix shell

Nix is optional; it is not required for the normal Bun and Cargo workflows. To use Nix for the development tools instead:

```sh
nix develop
```

Then run `mise run dev` from the repository root. The Nix shell provides the tools; Bun and Cargo still install their own project dependencies.

## Docker

The Dockerfile builds the main site with Determinate Nix and the Rust backend with Alpine Rust, then combines them into one image. The container serves the main site and API on port `4321`. Vision is not included in the container yet.

The GitHub workflow automatically builds and publishes the image with each release.
