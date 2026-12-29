import { MainLayout } from "@frontend/components/Layout";
import ListingPage from "@frontend/components/ListingPage";
import ey from "@assets/logos/ey.svg";
import bg from "@assets/logos/bg.svg";
import jgu from "@assets/logos/jgu.svg";
import python from "@assets/logos/python.svg";
import pytorch from "@assets/logos/pytorch.svg";
import typescript from "@assets/logos/typescript.svg";
import tux from "@assets/logos/tux.svg";
import prtg from "@assets/logos/prtg.svg";
import grafana from "@assets/logos/grafana.svg";
import postgresql from "@assets/logos/pqsl.svg";
import powershell from "@assets/logos/pwsh.svg";
import windowsserver from "@assets/logos/windowsserver.svg";
import typst from "@assets/logos/typst.svg";
import mathematica from "@assets/logos/mathematica.svg";
import torchquad from "@assets/logos/torchquad.svg";

const experience = [
  {
    date: "Seit 04/2026",
    company: "Ernst & Young",
    companyHref: "https://www.ey.com/de_de/services/ai",
    logo: ey,
    title: "Von KI-Anwendungsfällen zu funktionierenden Prototypen.",
    paragraphs: [
      "Ich arbeite mit Kunden, die wissen, dass sie KI einsetzen wollen, aber noch nicht, was sie damit bauen sollen. Ich helfe ihnen, einen passenden Anwendungsfall auszuwählen und ihn mit einem funktionierenden Prototypen zu testen. Anschließend klären wir, was das System im Produktivbetrieb leisten muss.",
      "Dazu gehört, Daten und Architektur zu prüfen, bevor ein Modell geschrieben wird. Außerdem richte ich MLOps und Monitoring ein und sorge für klare Verantwortlichkeiten über den gesamten Lebenszyklus des Systems.",
    ],
    tools: [
      { label: "Python", href: "https://python.org", icon: python },
      { label: "PyTorch", href: "https://pytorch.org", icon: pytorch },
      { label: "TypeScript", href: "https://www.typescriptlang.org", icon: typescript },
      { label: "Linux", href: "https://www.kernel.org", icon: tux },
    ],
  },
  {
    date: "11/2023 – 03/2026",
    company: "BGHM",
    companyHref: "https://www.bghm.de/bghm",
    logo: bg,
    title: "Überwachung von mehr als 2.000 Servern mit Grafana und PRTG.",
    paragraphs: [
      "Ich habe Grafana in die Monitoring-Landschaft der BGHM integriert und PRTG-Daten per REST und SQL angebunden. Außerdem habe ich die Migration von mehr als 2.000 Servern weg von MS SCOM begleitet.",
      "Die Dashboards sollten auch nach meinem Ausscheiden nutzbar bleiben. Ich habe PowerShell-Sensoren geschrieben, um Lücken in den vorhandenen Werkzeugen zu schließen, und Auszubildenden gezeigt, wie sie das System bedienen und pflegen.",
    ],
    tools: [
      { label: "PRTG", href: "https://www.paessler.com/de/prtg", icon: prtg },
      { label: "Grafana", href: "https://grafana.com/oss/grafana", icon: grafana },
      { label: "PostgreSQL", href: "https://www.postgresql.org", icon: postgresql },
      { label: "PowerShell", href: "https://github.com/PowerShell/PowerShell", icon: powershell },
      { label: "Windows Server", href: "https://www.microsoft.com/de-de/windows-server", icon: windowsserver },
    ],
  },
  {
    date: "09/2021 – 10/2023",
    company: "JGU Mainz",
    companyHref: "https://www.zdv.uni-mainz.de",
    logo: jgu,
    title: "Betreuung von HPC-Clustern und Modernisierung interner Werkzeuge.",
    paragraphs: [
      "Am HPC-Cluster der JGU habe ich die Recheninfrastruktur betreut und die zugehörigen Werkzeuge weiterentwickelt. Ich habe interne Anwendungen auf moderne TypeScript-Frameworks portiert und Python-Skripte für den Clusterbetrieb geschrieben.",
      "Außerdem habe ich ein System zur Bestandserfassung aufgebaut, das die Cluster-Hardware zuverlässig erfasst.",
    ],
    tools: [
      { label: "Python", href: "https://python.org", icon: python },
      { label: "TypeScript", href: "https://www.typescriptlang.org", icon: typescript },
      { label: "Linux", href: "https://www.kernel.org", icon: tux },
    ],
  },
  {
    date: "Physik (B.Sc.)",
    company: "JGU Mainz",
    companyHref: "https://www.uni-mainz.de",
    logo: jgu,
    title: "Ein neuronales Netz in PyTorch für die Schrödinger-Gleichung.",
    paragraphs: [
      "In meinem Physik-Bachelorstudium lag der Schwerpunkt auf Informatik. In meiner Abschlussarbeit habe ich ein neuronales Netz mit einer Variationsmethode zur Lösung der Schrödinger-Gleichung eingesetzt.",
      "Trainiert habe ich das Modell mit PyTorch; für die numerische Integration habe ich Torchquad verwendet.",
    ],
    tools: [
      { label: "Python", href: "https://python.org", icon: python },
      { label: "Typst", href: "https://typst.app", icon: typst },
      { label: "Mathematica", href: "https://www.wolfram.com/mathematica/", icon: mathematica },
      { label: "PyTorch", href: "https://pytorch.org", icon: pytorch },
      { label: "Torchquad", href: "https://torchquad.readthedocs.io/en/main/", icon: torchquad },
    ],
  },
];

const listingItems = experience.map((job) => ({
  title: job.title,
  borderClass: "md:border-l-secondary",
  asideHtml: `<div class="flex flex-wrap items-center gap-2 whitespace-normal sm:block"><p class="m-0 order-2 text-lg leading-relaxed text-ink/60 sm:order-none">${job.date}</p><p class="m-0 order-1 flex items-center text-lg sm:order-none sm:mt-2"><img src="${job.logo}" alt="" class="mr-1 inline-block h-4 w-4 align-text-top" /><a href="${job.companyHref}" class="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">${job.company}</a></p></div>`,
  contentHtml: `<div class="space-y-4 text-base leading-relaxed text-ink/80">${job.paragraphs.map((paragraph) => `<p class="max-w-[62ch] text-justify hyphens-auto">${paragraph}</p>`).join("")}<p class="text-sm leading-snug text-ink/60"><span class="font-medium">Tools:</span> ${job.tools.map((tool) => `<a href="${tool.href}" class="inline-flex items-center gap-1 text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary px-1"><img src="${tool.icon}" alt="" aria-hidden="true" class="h-4 w-4 object-contain" />${tool.label}</a>`).join(" ")}</p></div>`,
}));

export default function CV() {
  return (
    <MainLayout
      pageTitle="Arbeit — Filipe Ramalho"
      description="Angewandtes Machine Learning, belastbare Betriebsinfrastruktur und Software, auf die sich Menschen verlassen können."
      title="Arbeit."
    >
      <ListingPage items={listingItems} listClassName="space-y-12 sm:space-y-16" client:idle />
    </MainLayout>
  );
}
