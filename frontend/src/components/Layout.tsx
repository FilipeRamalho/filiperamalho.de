import { useEffect } from "react";
import type { ReactNode } from "react";
import { Head } from "minista/head";
import Footer from "./Footer";
import ThemeSwitcher from "./ThemeSwitcher";

export type PageMetadata = {
  title: string;
  description: string;
};

export const defaultPageMetadata: PageMetadata = {
  title: "Filipe Ramalho",
  description: "Filipe Ramalho — machine learning engineer and liberal writer. Applied ML, essays on democracy and institutions, and workshops for teams and public groups.",
};

export const indexPageMetadata: PageMetadata = {
  title: "Filipe Ramalho",
  description: "Hallo, mein Name ist Filipe Ramalho! Ich beschäftige mich aktiv mit Machine Learning und Data Science. Guck mal rein um zu sehen was ich alles so mache.",
};

export const mainPageTitleClass = "m-0 max-w-[18ch] break-words font-display text-[clamp(2.25rem,6vw,3.75rem)] font-semibold leading-[1.05] text-ink text-balance hyphens-none";

export function formatPageTitle(title: string) {
  const normalized = title.trim().replace(/[?!]+$/u, "");
  return normalized.endsWith(".") ? normalized : `${normalized}.`;
}

export type BackLink = {
  href: string;
  label: string;
};

function PageHead({ title: pageTitle, description }: PageMetadata) {
  useEffect(() => {
    document.title = pageTitle;
    document.documentElement.lang = "de";

    let descriptionMeta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.name = "description";
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.content = description;

    const viewport = document.head.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    viewport?.setAttribute("content", "width=device-width, initial-scale=1.0, viewport-fit=cover");
  }, [pageTitle, description]);

  return (
    <Head>
      <title key="title">{pageTitle}</title>
      <meta key="description" name="description" content={description} />
    </Head>
  );
}

type MainLayoutProps = {
  title?: string;
  pageTitle?: string;
  description?: string;
  backLinks?: BackLink[];
  children?: ReactNode;
  showStartpageLink?: boolean;
  compact?: boolean;
  reading?: boolean;
  viewport?: boolean;
  showThemeSwitcher?: boolean;
  showFooter?: boolean;
};

export function MainLayout({
  title,
  pageTitle,
  description,
  backLinks = [],
  children,
  showStartpageLink = true,
  compact = false,
  reading = false,
  viewport = false,
  showThemeSwitcher = true,
  showFooter = true,
}: MainLayoutProps) {
  const backLinkClass = [
    "inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
    reading ? "text-ink decoration-ink/30 hover:text-primary hover:decoration-primary/60" : "text-primary decoration-primary/40 hover:decoration-primary",
  ].join(" ");
  const pageTitleClass = reading
    ? "m-0 w-full max-w-none break-words font-display text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.08] text-ink hyphens-none"
    : mainPageTitleClass;

  const contentSpacing = viewport
    ? "flex min-h-0 grow flex-col overflow-hidden"
    : `grow px-5 pb-12 sm:px-10 sm:pb-12 ${compact ? "pt-20 sm:pt-8" : "pt-5 sm:pt-16"}`;

  return (
    <div className={viewport
      ? "text-base flex h-dvh flex-col overflow-hidden"
      : reading
        ? "text-base reading-layout mx-auto flex min-h-screen w-full max-w-200 flex-col"
        : "text-base flex min-h-screen flex-col"
    }>
      <PageHead title={pageTitle ?? defaultPageMetadata.title} description={description ?? defaultPageMetadata.description} />
      {showThemeSwitcher && <ThemeSwitcher />}
      <div className={viewport
        ? "z-1 flex h-full min-h-0 w-full flex-col overflow-hidden bg-paper"
        : reading
          ? "z-1 flex h-full min-h-0 w-full grow flex-col bg-paper rounded-[0_0_var(--radius-large)_var(--radius-large)]"
          : "w-full h-full min-h-screen bg-paper z-1 rounded-[0_0_var(--radius-large)_var(--radius-large)]"
      }>
        <div className={`mx-auto w-full ${viewport ? "max-w-none" : reading ? "max-w-200" : "max-w-300"} ${contentSpacing}`}>
          {(showStartpageLink || backLinks.length > 0) && (
            <nav aria-label="Seitennavigation" className="mb-6 flex flex-wrap gap-x-5 gap-y-1">
              {showStartpageLink && (
                <a className={backLinkClass} href="/">
                  ← Startseite
                </a>
              )}
              {backLinks.map((link) => (
                <a className={backLinkClass} href={link.href} key={`${link.href}-${link.label}`}>
                  ← {link.label}
                </a>
              ))}
            </nav>
          )}
          {title && (
            <header>
              <h1 className={pageTitleClass}>
                {formatPageTitle(title)}
              </h1>
            </header>
          )}
          {children}
        </div>
      </div>
      {!viewport && showFooter && <Footer />}
    </div>
  );
}

type IndexLayoutProps = {
  children?: ReactNode;
};

export function IndexLayout({ children }: IndexLayoutProps) {
  return (
    <div className="text-base flex min-h-screen flex-col">
      <PageHead title={indexPageMetadata.title} description={indexPageMetadata.description} />
      <ThemeSwitcher />
      <div className="relative w-full h-full min-h-screen bg-paper z-20 rounded-[0_0_var(--radius-large)_var(--radius-large)]">
        {children}
      </div>
      <Footer />
    </div>
  );
}
