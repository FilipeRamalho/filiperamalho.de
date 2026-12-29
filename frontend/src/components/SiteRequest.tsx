import { MainLayout, formatPageTitle } from "@frontend/components/Layout";

type ContactRequest = {
  id: string;
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  created_at: number;
};

export function enhanceSiteRequest() {
  const root = document.querySelector<HTMLElement>("[data-site-request]");
  if (!root) return;
  const loading = root.querySelector<HTMLElement>("[data-site-request-loading]");
  const error = root.querySelector<HTMLElement>("[data-site-request-error]");
  const content = root.querySelector<HTMLElement>("[data-site-request-content]");
  const pathMatch = window.location.pathname.match(/^\/site\/request\/([^/]+)\/?$/);
  const id = root.dataset.requestId || (pathMatch ? decodeURIComponent(pathMatch[1]) : "");

  const showError = () => {
    if (loading) loading.hidden = true;
    if (content) content.hidden = true;
    if (error) error.hidden = false;
    const heading = document.querySelector("h1");
    if (heading) heading.textContent = formatPageTitle("Anfrage nicht gefunden");
    document.title = "Anfrage nicht gefunden — Filipe Ramalho";
  };
  if (!id) { showError(); return; }

  void fetch(`/api/request/${encodeURIComponent(id)}`)
    .then(async (response) => {
      if (!response.ok) throw new Error("Request not found");
      return await response.json() as ContactRequest;
    })
    .then((request) => {
      if (loading) loading.hidden = true;
      if (error) error.hidden = true;
      if (content) content.hidden = false;
      const fields: Record<string, string> = { name: request.name, email: request.email, company: request.company || "—", topic: request.topic };
      for (const [key, value] of Object.entries(fields)) {
        const element = root.querySelector<HTMLElement>(`[data-site-request-field="${key}"]`);
        if (element) element.textContent = value;
      }
      const date = root.querySelector<HTMLElement>("[data-site-request-date]");
      if (date) date.textContent = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(request.created_at * 1000));
      const message = root.querySelector<HTMLElement>("[data-site-request-message]");
      if (message) message.textContent = request.message;
      const requestId = root.querySelector<HTMLElement>("[data-site-request-id]");
      if (requestId) requestId.textContent = request.id;
      const heading = document.querySelector("h1");
      if (heading) heading.textContent = formatPageTitle("Ihre Anfrage");
      document.title = `Anfrage ${request.id} — Filipe Ramalho`;
    })
    .catch(showError);
}

if (typeof document !== "undefined") enhanceSiteRequest();

export default function SiteRequest({ id }: { id?: string }) {
  return (
    <MainLayout
      pageTitle="Anfrage — Filipe Ramalho"
      description="Gespeicherte Kontaktanfrage"
      title="Ihre Anfrage"
      backLinks={[{ href: "/contact", label: "Kontakt" }]}
    >
      <div className="mt-8 max-w-[62ch] space-y-6 pb-8" data-site-request data-request-id={id ?? ""}>
        <p className="m-0 text-sm text-ink-quiet" data-site-request-loading>Anfrage wird geladen …</p>
        <div data-site-request-error hidden>
          <p className="m-0">Diese Anfrage wurde nicht gefunden. <a className="text-primary underline" href="/contact">Zur Kontaktseite</a></p>
        </div>
        <div className="space-y-6" data-site-request-content hidden>
          <p className="m-0 text-sm text-ink-quiet">Gespeichert am <span data-site-request-date /></p>
          <dl className="m-0 grid gap-4 sm:grid-cols-2">
            <div><dt className="text-sm font-medium text-ink-quiet">Name</dt><dd className="m-0 mt-1" data-site-request-field="name" /></div>
            <div><dt className="text-sm font-medium text-ink-quiet">E-Mail</dt><dd className="m-0 mt-1 break-all" data-site-request-field="email" /></div>
            <div><dt className="text-sm font-medium text-ink-quiet">Unternehmen</dt><dd className="m-0 mt-1" data-site-request-field="company" /></div>
            <div><dt className="text-sm font-medium text-ink-quiet">Thema</dt><dd className="m-0 mt-1" data-site-request-field="topic" /></div>
          </dl>
          <section>
            <h2 className="mb-3 border-b border-ink/15 pb-2 font-display text-2xl">Nachricht</h2>
            <p className="m-0 whitespace-pre-wrap leading-relaxed text-ink/80" data-site-request-message />
          </section>
          <p className="m-0 text-sm text-ink-quiet">Zuordnung: <code className="font-mono" data-site-request-id /></p>
        </div>
      </div>
    </MainLayout>
  );
}
