import { MainLayout } from "@frontend/components/Layout";

const sectionHeadingClass = "m-0 border-b border-ink pb-1 font-display text-2xl leading-none text-ink sm:text-3xl";
const contactLinkClass = "break-words font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function Impressum() {
  return (
    <MainLayout
      pageTitle="Impressum — Filipe Ramalho"
      description="Impressum und Kontaktinformationen von Filipe Ramalho."
      title="Impressum."
    >
      <div className="mt-8 max-w-[68ch] space-y-10 sm:mt-12 sm:space-y-12">
        <section aria-labelledby="impressum-angaben">
          <h2 id="impressum-angaben" className={sectionHeadingClass}>Angaben gemäß § 5 TMG</h2>
          <address className="mt-4 font-sans text-base not-italic leading-relaxed text-ink/80">
            <p className="m-0">Filipe Manuel De Sousa Ramalho</p>
            <p className="m-0">Berlinerstr. 29, 55131 Mainz</p>
            <p className="m-0">Deutschland</p>
          </address>
        </section>

        <section aria-labelledby="impressum-kontakt">
          <h2 id="impressum-kontakt" className={sectionHeadingClass}>Kontakt</h2>
          <div className="mt-4 space-y-2 font-sans text-base leading-relaxed text-ink/80">
            <p className="m-0"><span className="font-medium text-ink">Telefon/Signal/WhatsApp:</span>{" "}
              <a className={contactLinkClass} href="tel:+4917622095047">+49 176 22095047</a>
            </p>
            <p className="m-0"><span className="font-medium text-ink">E-Mail:</span>{" "}
              <a className={`${contactLinkClass} break-all`} href="mailto:privat@filiperamalho.de">privat@filiperamalho.de</a>
            </p>
          </div>
        </section>

        <section aria-labelledby="impressum-rechtliches">
          <h2 id="impressum-rechtliches" className={sectionHeadingClass}>Rechtliche Hinweise</h2>
          <div className="mt-4 space-y-4 font-sans text-base leading-relaxed text-ink/80">
            <p className="m-0">Verantwortlich für den Inhalt: Filipe Manuel De Sousa Ramalho (Anschrift wie oben).</p>
            <p className="m-0">Trotz sorgfältiger inhaltlicher Kontrolle übernehmen wir keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich.</p>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
