import { MainLayout } from "@frontend/components/Layout";

export default function NotFound({ path, error }: { path?: string; default?: boolean; error?: unknown }) {
  const currentPath = path ?? (typeof window === "undefined" ? "/" : window.location.pathname);
  const is500 = currentPath === "/500";

  return (
    <MainLayout
      pageTitle={`${is500 ? "500" : "404"} — Filipe Ramalho`}
      title={`${is500 ? "500" : "404"}.`}
    >
      <div className="mt-4">
        {is500 ? (
          <>
            <p className="m-0 font-serif text-[17px] leading-[1.65] text-ink/70">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
            <p className="mt-6 mb-0 font-serif text-[17px] leading-[1.65] text-ink/70">
              Try again in a moment, or head back to the <a href="/" className="text-primary border-b border-primary/40 hover:border-primary">front page</a>.
            </p>
          </>
        ) : (
          <p className="m-0 font-serif text-[17px] leading-[1.65] text-ink/70">
            Try the <a href="/" className="text-primary border-b border-primary/40 hover:border-primary">front page</a>.
          </p>
        )}
      </div>
    </MainLayout>
  );
}
