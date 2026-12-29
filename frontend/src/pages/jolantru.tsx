import { IndexLayout, formatPageTitle, mainPageTitleClass } from "@frontend/components/Layout";
import { SpectrePatch } from "@frontend/components/Spectre";

export default function Jolantru() {
  return <IndexLayout>
    <SpectrePatch generations={4} />
    <main id="content" className="relative isolate mx-auto w-full max-w-300 bg-paper py-5 pl-5 pr-10 sm:p-10 sm:pt-16">
      <div className="relative z-10">
        <header className="mb-12">
          <div className="flex items-center gap-4">
            <h1 className={mainPageTitleClass}>
              {formatPageTitle("Jolan'Tru")}
            </h1>
            <span className="text-3xl leading-none" aria-hidden="true">🖖</span>
          </div>
          <p className="mt-6 mb-0 max-w-[62ch] text-base leading-relaxed text-ink/80 text-justify hyphens-auto">
            Ein Ort für IT-Experimente aus und für die liberale Blase. Hier sammle und hoste ich kleine digitale Werkzeuge und Ideen. Ein Projekt von{" "}
            <a className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary" href="https://filiperamalho.de">Filipe Ramalho</a>.
          </p>
        </header>

        <section aria-label="IT-Experimente" className="space-y-8">
          <article className="border-l-2 border-primary py-2 pl-5 transition-colors hover:bg-primary/[.04]">
            <a
              className="group block no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              href="https://depotrechner.jolantru.eu"
              aria-label="JuLis-Depot-Rechner öffnen"
            >
              <h2 className="m-0 text-2xl font-bold leading-tight text-primary group-hover:underline">
                JuLis-Depot-Rechner
              </h2>
              <p className="mt-3 mb-0 max-w-[62ch] text-base leading-relaxed text-ink/80 text-justify hyphens-auto">
                Ein Rechner zur Rentenreform der Jungen Liberalen, mit dem sich die Auswirkungen des Reformvorschlags berechnen und veranschaulichen lassen.
              </p>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline decoration-primary/40 underline-offset-4 group-hover:decoration-primary">
                Rechner öffnen <span aria-hidden="true">↗</span>
              </span>
            </a>
            <a className="mt-2 inline-flex min-h-11 items-center font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" href="#">
              Hintergrundartikel zur Rentenreform
            </a>
          </article>
        </section>

        <p className="mt-12 mb-0 text-xs text-ink/45">
          Kachelung mittels Chiral Aperiodic Monotile von David Smith, Joseph Samuel Myers, Craig S. Kaplan und Chaim Goodman-Strauss (2023) ·{" "}
          <a className="underline underline-offset-2 hover:text-ink" href="https://cs.uwaterloo.ca/~csk/spectre/">Paper</a>
        </p>
      </div>
    </main>
  </IndexLayout>;
}
