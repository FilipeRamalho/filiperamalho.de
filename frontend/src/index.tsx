import type { ReactNode } from "react";
import { Head } from "minista/head";
import type { LayoutProps } from "minista/types";
import { defaultPageMetadata } from "@frontend/components/Layout";
import "@frontend/styles/global.css";

const themeInitialization = `(function () {
  const preference = localStorage.getItem("color-theme") || "system";
  const systemTheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = preference === "system" ? systemTheme : preference;
})();`;

export default function Layout({ title, description, children }: LayoutProps & { description?: string; children: ReactNode }) {
  return (
    <html lang="de">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <link rel="icon" type="image/svg" href="/favicon.svg" />
        <script dangerouslySetInnerHTML={{ __html: themeInitialization }} />
        <Head>
          <title key="title">{title || defaultPageMetadata.title}</title>
          <meta key="description" name="description" content={description ?? defaultPageMetadata.description} />
        </Head>
        <script type="module" src="/src/components/ThemeSwitcher.tsx" />
      </head>
      <body>{children}</body>
    </html>
  );
}
