import { defineConfig, pluginIsland, pluginSsg } from "minista";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { pluginPreact } from "./src/preact.ts";
import { syncAppleMusic } from "./scripts/sync-apple-music.ts";

const syncGlobal = globalThis as typeof globalThis & { __appleMusicSync?: Promise<unknown> };
const rootDir = import.meta.dirname;

export default defineConfig({
  root: rootDir,
  plugins: [
    {
      name: "route-fallbacks",
      enforce: "pre",
      configureServer(server) {
        server.watcher.add(resolve(rootDir, "../content"));
        server.middlewares.use((request, response, next) => {
          const url = new URL(request.url ?? "/", "http://localhost");
          const pathname = url.pathname;
          if (pathname === "/site/request" || pathname.startsWith("/site/request/")) {
            const shellUrl = `/site/request/${url.search}`;
            request.url = shellUrl;
            request.originalUrl = shellUrl;
            next();
            return;
          }
          const isInternal = pathname === "/api" || pathname.startsWith("/api/") || pathname.startsWith("/@") || pathname.startsWith("/src/") || pathname.startsWith("/node_modules/");
          const hasExtension = pathname.split("/").pop()?.includes(".") ?? false;
          if (pathname !== "/" && pathname.endsWith("/") && !isInternal && !hasExtension) {
            response.statusCode = 307;
            response.setHeader("Location", `${pathname.replace(/\/+$/, "")}${url.search}`);
            response.end();
            return;
          }
          next();
        });
      },
    },
    pluginSsg({
      layout: "src/index.tsx",
      mdx: {
        frontmatter: { name: "frontmatter" },
        jsxImportSource: "react",
      },
    }),
    pluginIsland(),
    {
      name: "dev-island-cache",
      enforce: "post",
      transformIndexHtml: {
        order: "post",
        handler(_html, context) {
          const server = context.server;
          if (!server) return;
          const environment = server.environments.client;
          for (const module of environment.moduleGraph.idToModuleMap.values()) {
            const id = module.id ?? "";
            if (id.includes(".minista/island/serve/") || id.includes("minista:island-import:")) {
              environment.moduleGraph.invalidateModule(module);
            }
          }
        },
      },
    },
    pluginPreact(),
    tailwindcss(),
    {
      name: "sync-apple-music",
      async buildStart() {
        syncGlobal.__appleMusicSync ??= syncAppleMusic(resolve(rootDir, ".."));
        await syncGlobal.__appleMusicSync;
      },
    },
  ],
  publicDir: resolve(rootDir, "../public"),
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@content": resolve(rootDir, "../content"),
      "@assets": resolve(rootDir, "src/assets"),
      "@frontend": resolve(rootDir, "src"),
    },
  },
  server: {
    allowedHosts: true,
    fs: { allow: [resolve(rootDir, "..")] },
    proxy: {
      "/api": `http://127.0.0.1:${process.env.DEV_API_PORT ?? "3001"}`,
    },
  },
});
