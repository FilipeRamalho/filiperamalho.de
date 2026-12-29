import { useState } from "react";

type ContactResponse = { id: string };
type RequestProfile = { contact: string; company: string; email: string };

async function submitContact(form: HTMLFormElement, profile?: RequestProfile): Promise<string> {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: profile?.contact ?? value("name"),
      email: profile?.email ?? value("email"),
      company: profile?.company ?? value("company"),
      topic: value("topic"),
      message: value("message"),
    }),
  });
  if (!response.ok) throw new Error("Contact request failed");
  const result = (await response.json()) as ContactResponse;
  return result.id;
}

export default function ProjectRequestForm({ className = "", redirectOnSuccess, profile }: { className?: string; redirectOnSuccess?: boolean; profile?: RequestProfile }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdId, setCreatedId] = useState("");
  const topicField = <label className="block space-y-2 text-sm font-medium text-ink">
    <span>Thema *</span>
    <div className="relative">
      <select name="topic" required defaultValue="" className="min-h-11 w-full appearance-none rounded-none border border-ink/20 bg-paper pl-3 pr-10 text-base font-normal text-ink focus-visible:outline-2 focus-visible:outline-primary">
        <option value="" disabled>Wähle aus</option>
        <option value="KI / Data">KI / Data</option>
        <option value="Software / Technik">Software / Technik</option>
        <option value="Liberale Politik">Liberale Politik</option>
        <option value="Sonstiges">Sonstiges</option>
      </select>
      <svg aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-quiet" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  </label>;

  return (
    <div className={className}>
      <p className="m-0 text-base leading-relaxed text-ink/80">
        {profile ? "Deine Profildaten werden übernommen. Beschreibe kurz dein Projekt oder deine Idee." : "Hast du ein Projekt oder eine Idee? Erzähl mir davon und fülle das Formular aus. Danach bekommst du eine Übersichtsseite mit einer zufälligen Adresse."}
      </p>

      <form
        id="project-inquiry"
        className="mt-8 space-y-6"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          if (!form.reportValidity()) return;
          setSubmitting(true);
          setError("");
          setCreatedId("");
          try {
            const id = await submitContact(form, profile);
            if (redirectOnSuccess) {
              window.location.assign(`/site/request/${encodeURIComponent(id)}`);
            } else {
              setCreatedId(id);
            }
          } catch {
            setError("Deine Anfrage konnte nicht gespeichert werden. Bitte versuch es noch einmal.");
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {profile ? <div className="border border-ink/15 bg-ink/5 p-4 text-sm leading-relaxed" data-request-profile>
          <p className="m-0 font-medium text-ink">{profile.contact} · {profile.company}</p>
          <p className="m-0 mt-1 text-ink-quiet">{profile.email}</p>
        </div> : <div className="grid gap-5 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>Name *</span>
            <input name="name" type="text" required autoComplete="name" className="min-h-11 w-full rounded-none border border-ink/20 bg-paper px-3 text-base font-normal text-ink placeholder:text-ink-quiet focus-visible:outline-2 focus-visible:outline-primary" />
          </label>
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>E-Mail *</span>
            <input name="email" type="email" required autoComplete="email" className="min-h-11 w-full rounded-none border border-ink/20 bg-paper px-3 text-base font-normal text-ink placeholder:text-ink-quiet focus-visible:outline-2 focus-visible:outline-primary" />
          </label>
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>Unternehmen (optional)</span>
            <input name="company" type="text" autoComplete="organization" className="min-h-11 w-full rounded-none border border-ink/20 bg-paper px-3 text-base font-normal text-ink placeholder:text-ink-quiet focus-visible:outline-2 focus-visible:outline-primary" />
          </label>
          {topicField}
        </div>}
        {profile && topicField}

        <label className="block space-y-2 text-sm font-medium text-ink">
          <span>Worum geht es in deinem Projekt oder deiner Anfrage? *</span>
          <textarea name="message" required rows={6} className="min-h-32 w-full rounded-none border border-ink/20 bg-paper px-3 py-3 text-base font-normal leading-relaxed text-ink placeholder:text-ink-quiet focus-visible:outline-2 focus-visible:outline-primary"></textarea>
        </label>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" disabled={submitting} className="inline-flex min-h-11 items-center justify-center rounded-none bg-ink px-5 text-sm font-semibold text-paper transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:opacity-50">
            {submitting ? "Wird gesendet …" : "Anfrage senden"}
          </button>
          <p className="m-0 max-w-[42ch] text-sm leading-relaxed text-ink-quiet">
            Nach dem Absenden kannst du deine Anfrage über die zufällige Adresse wieder öffnen.
          </p>
        </div>
        {error && <p role="alert" className="m-0 text-sm text-error">{error}</p>}
      </form>
      {createdId && <p role="status" className="mt-5 border-l-2 border-primary bg-primary/5 p-4 text-sm leading-relaxed text-ink">Anfrage gespeichert. <a className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary" href={`/site/request/${encodeURIComponent(createdId)}`}>Über die zufällige Adresse öffnen</a></p>}
    </div>
  );
}
