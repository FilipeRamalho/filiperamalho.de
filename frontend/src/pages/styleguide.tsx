import type { CSSProperties, ReactNode } from "react";
import { MainLayout } from "@frontend/components/Layout";

const sectionClass = "scroll-mt-6 py-10 first:pt-0";
const headingClass = "m-0 pb-2 font-display text-2xl font-semibold leading-none text-ink sm:text-3xl";
const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-none px-5 text-sm font-semibold leading-5 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4";
const inputClass = "min-h-11 w-full rounded-none px-3 text-base font-normal focus-visible:outline-2";
const labelClass = "block space-y-2 text-sm font-medium";
const previewBorder = "1px solid color-mix(in srgb, var(--theme-ink) 20%, transparent)";
const inkStyle: CSSProperties = { color: "var(--theme-ink)" };
const quietStyle: CSSProperties = { color: "var(--theme-ink-quiet)" };
const previewInputStyle: CSSProperties = {
  backgroundColor: "var(--theme-paper)",
  color: "var(--theme-ink)",
  border: previewBorder,
  outlineColor: "var(--theme-primary)",
};

const themeStyles: Record<"light" | "dark", CSSProperties> = {
  light: {
    colorScheme: "light",
    "--theme-primary": "var(--theme-base-primary)",
    "--theme-paper": "var(--theme-base-paper)",
    "--theme-ink": "var(--theme-base-ink)",
    "--theme-ink-quiet": "var(--theme-base-ink-quiet)",
    "--theme-liberal": "var(--theme-base-liberal)",
  } as CSSProperties,
  dark: {
    colorScheme: "dark",
    "--theme-primary": "var(--theme-base-liberal)",
    "--theme-paper": "var(--theme-base-primary)",
    "--theme-ink": "var(--theme-base-paper)",
    "--theme-ink-quiet": "color-mix(in srgb, var(--theme-base-paper) 92%, transparent)",
    "--theme-liberal": "var(--theme-base-liberal)",
  } as CSSProperties,
};

const swatches = [
  { name: "Primary", token: "--theme-base-primary", value: "oklch(0.444 0.111 244.532)", usage: "Links, Akzente und Fokus" },
  { name: "Paper", token: "--theme-base-paper", value: "oklch(1 0 0)", usage: "Flächen und Hintergründe" },
  { name: "Ink", token: "--theme-base-ink", value: "oklch(0.3 0 0)", usage: "Text und Icons" },
  { name: "Ink quiet", token: "--theme-base-ink-quiet", value: "oklch(0.5 0 0)", usage: "Metadaten und sekundärer Text" },
  { name: "Liberal", token: "--theme-base-liberal", value: "oklch(0.899 0.186 97.857)", usage: "Akzent im Dark Mode" },
];

const typeScale = [
  { role: "Page Title", example: "CI.", specification: "Tanker 600 · clamp(2.25rem, 6vw, 3.75rem)", leading: "1.05" },
  { role: "Section", example: "Farben", specification: "Tanker 600 · 24px / 30px ab sm", leading: "1" },
  { role: "Lead", example: "Einleitung", specification: "DM Sans 400 · 18px", leading: "1.625" },
  { role: "Body", example: "Fließtext", specification: "DM Sans 400 · 16px CI / 18px Artikel", leading: "1.625 / 1.75" },
  { role: "Meta", example: "26. Dez 2026", specification: "DM Mono 400 · 11–12px", leading: "1.4–1.6" },
];

const teaserExamples = {
  compact: { title: "Titel des Textes", meta: "Datum" },
  topic: { title: "Ein längerer Titel bricht kontrolliert um", meta: "Meta" },
};

const spacingScale = [
  { label: "Titel → Ruler", value: "8 px" },
  { label: "Ruler → Inhalt", value: "32 px" },
  { label: "Untertitel → Inhalt", value: "20 px" },
  { label: "Sektion vertikal", value: "40 px" },
  { label: "Preview", value: "24 / 32 px" },
];

function PreviewSurface({ mode, children, className = "", style }: { mode: "light" | "dark"; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      data-ci-preview={mode}
      style={{
        ...themeStyles[mode],
        backgroundColor: "var(--theme-paper)",
        color: "var(--theme-ink)",
        border: previewBorder,
        ...style,
      }}
      className={`p-6 sm:p-8 ${className}`}
    >
      {children}
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={sectionClass} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} style={{ borderBottom: "1px solid var(--theme-ink)" }} className={headingClass}>{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function ElementGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="min-w-0">
      <h3 style={{ color: "var(--theme-ink)", borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 15%, transparent)" }} className="m-0 pb-2 font-display text-xl leading-none">{title}</h3>
      <div className="mt-5">{children}</div>
    </article>
  );
}

function ThemePanel({ mode }: { mode: "light" | "dark" }) {
  return (
    <PreviewSurface mode={mode}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 style={inkStyle} className="m-0 font-display text-xl leading-none">{mode === "light" ? "Light" : "Dark"}</h3>
        <span style={quietStyle} className="font-mono text-[10px] uppercase tracking-wider">data-theme={mode}</span>
      </div>
      <div className="mt-6 flex gap-2" aria-hidden="true">
        {(["primary", "paper", "ink", "liberal"] as const).map((token) => <span key={token} className="h-8 flex-1" style={{ backgroundColor: `var(--theme-${token})`, border: "1px solid oklch(0.5 0 0)" }} />)}
      </div>
      <p style={inkStyle} className="mb-0 mt-6 text-sm leading-relaxed">Text auf Paper</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <span style={{ color: "var(--theme-primary)", textDecorationColor: "color-mix(in srgb, var(--theme-primary) 40%, transparent)" }} className="font-medium underline underline-offset-4">Primary Link</span>
        <button type="button" style={{ backgroundColor: "var(--theme-primary)", color: "var(--theme-paper)", outlineColor: "var(--theme-primary)" }} className={buttonClass}>Primary Action</button>
      </div>
    </PreviewSurface>
  );
}

function IconSpecimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <svg aria-hidden="true" width={24} height={24} style={{ color: "var(--theme-primary)" }} className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
      <span style={inkStyle} className="font-sans text-xs font-medium">{label}</span>
    </div>
  );
}

function TeaserRow({ post, variant }: { post: { title: string; meta: string }; variant: "compact" | "topic" }) {
  return (
    <div data-ci-teaser={variant} style={{ borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 15%, transparent)" }} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
      <span style={inkStyle} className="min-w-0 break-words text-sm font-normal leading-snug sm:text-base">{post.title}</span>
      <span style={quietStyle} className="flex items-center gap-2 font-mono text-[11px] leading-none">
        <span>{post.meta}</span>
        <span aria-hidden="true" style={{ color: "var(--theme-primary)", opacity: 0.4 }} className="inline-block text-xs">→</span>
      </span>
    </div>
  );
}

function AbstractLines({ widths, className = "" }: { widths: number[]; className?: string }) {
  return (
    <div aria-hidden="true" className={`space-y-2 ${className}`}>
      {widths.map((width, index) => <span key={`${width}-${index}`} className="block h-1" style={{ width: `${width}%`, backgroundColor: "var(--theme-ink)", opacity: 0.12 }} />)}
    </div>
  );
}

const documentTextEdges: CSSProperties = { left: "11.9048%", right: "9.5238%" };
const documentMetaSize = "clamp(0.375rem, 1.4cqw, 0.5rem)";
const documentBodySize = "clamp(0.4375rem, 1.6cqw, 0.625rem)";
const documentRowGrid: CSSProperties = { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "0.75rem" };
const documentPageStyle: CSSProperties = { containerType: "inline-size", position: "relative", overflow: "hidden", aspectRatio: "210 / 297", border: previewBorder, backgroundColor: "var(--theme-paper)", color: "var(--theme-ink)" };
const documentItems = [
  { label: "Konzept und Beratung", amount: "480,00 €" },
  { label: "Umsetzung und Review", amount: "760,00 €" },
] as const;

type DocumentItem = { label: string; amount: string };
type DocumentSummaryItem = DocumentItem & { emphasis?: boolean };

function DocumentMarks() {
  return <>{[["105", "35.3535%"], ["210", "70.7071%"], ["148.5", "50%"]].map(([mark, top]) => <span key={mark} data-ci-letter-mark={mark} aria-hidden="true" style={{ position: "absolute", top, left: 0, width: "2.38095%", borderTop: "1px solid var(--theme-ink-quiet)", opacity: 0.35 }} />)}</>;
}

function BusinessDocument({ format, standard, info, sender, recipient, children }: { format: "letter" | "offer" | "invoice"; standard: string; info: readonly string[]; sender: string; recipient: readonly string[]; children: ReactNode }) {
  return (
    <div data-ci-format={format} data-ci-standard={standard} style={documentPageStyle}>
      <div data-ci-letter-header style={{ position: "absolute", top: "4%", ...documentTextEdges, height: "11.1515%" }}>
        <p style={{ ...inkStyle, fontSize: "clamp(0.625rem, 3.2cqw, 1.5rem)" }} className="m-0 font-display font-semibold leading-none">Filipe Ramalho.</p>
        <p style={{ ...quietStyle, fontSize: documentMetaSize }} className="m-0 mt-1 font-mono">Absender</p>
      </div>

      <div data-ci-letter-info style={{ ...quietStyle, position: "absolute", top: "16.835%", left: "59.5238%", width: "35.7143%", fontSize: documentMetaSize, lineHeight: 1.5 }} className="font-mono">
        {info.map((item, index) => <span key={`${item}-${index}`} className="block">{item}</span>)}
      </div>

      <div data-ci-letter-address-field style={{ position: "absolute", top: "15.1515%", left: "9.5238%", width: "40.4762%", height: "15.1515%" }}>
        <p data-ci-letter-sender style={{ ...quietStyle, position: "absolute", top: 0, left: "5.88235%", right: 0, fontSize: documentMetaSize, lineHeight: 1.2 }} className="m-0 font-mono">{sender}</p>
        <div data-ci-letter-recipient style={{ ...inkStyle, position: "absolute", top: "39.333%", left: "5.88235%", right: 0, fontSize: documentBodySize, lineHeight: 1.35 }}>
          {recipient.map((line, index) => <p key={`${line}-${index}`} className="m-0">{line}</p>)}
        </div>
      </div>

      {children}
      <DocumentMarks />
    </div>
  );
}

function DocumentLineItems({ items, summary }: { items: readonly DocumentItem[]; summary: readonly DocumentSummaryItem[] }) {
  return (
    <div data-ci-document-items style={{ fontSize: documentMetaSize, lineHeight: 1.35 }}>
      <div style={{ ...documentRowGrid, ...quietStyle, paddingBottom: "0.35rem", borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 20%, transparent)" }}>
        <span>Leistung</span><span>Betrag</span>
      </div>
      {items.map((item) => (
        <div key={item.label} style={{ ...documentRowGrid, padding: "0.4rem 0", borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 12%, transparent)" }}>
          <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{item.label}</span>
          <span className="font-mono" style={{ whiteSpace: "nowrap" }}>{item.amount}</span>
        </div>
      ))}
      {summary.map((row, index) => (
        <div key={row.label} data-ci-document-total={row.emphasis ? "true" : undefined} style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", paddingTop: index === 0 ? "0.45rem" : "0.2rem", fontWeight: row.emphasis ? 600 : 400, color: row.emphasis ? "var(--theme-ink)" : "var(--theme-ink-quiet)" }}>
          <span>{row.label}</span><span className="font-mono" style={{ whiteSpace: "nowrap" }}>{row.amount}</span>
        </div>
      ))}
    </div>
  );
}

function LetterFormat() {
  return (
    <BusinessDocument format="letter" standard="DIN 5008:2020-03 Form B" info={["Datum", "E-Mail", "Telefon"]} sender="Absender · Straße 1 · PLZ Ort" recipient={["Empfänger", "Straße 2", "PLZ Ort"]}>
      <p data-ci-letter-subject style={{ ...inkStyle, position: "absolute", top: "35%", ...documentTextEdges, fontSize: "clamp(0.4375rem, 1.8cqw, 0.75rem)", fontWeight: 600 }} className="m-0">Projektanfrage</p>
      <p data-ci-letter-salutation style={{ ...inkStyle, position: "absolute", top: "41%", ...documentTextEdges, fontSize: documentBodySize }} className="m-0">Sehr geehrte Damen und Herren,</p>
      <div data-ci-letter-body style={{ ...inkStyle, position: "absolute", top: "45%", ...documentTextEdges }}><AbstractLines widths={[100, 94, 98, 88, 96, 72]} /></div>
      <div data-ci-letter-signature style={{ ...inkStyle, position: "absolute", bottom: "6.734%", ...documentTextEdges, fontSize: documentBodySize }}>
        <p className="m-0">Mit freundlichen Grüßen</p>
        <div aria-hidden="true" style={{ height: "clamp(1rem, 4cqw, 2rem)" }} />
        <p style={{ ...inkStyle, fontSize: "clamp(0.625rem, 2.4cqw, 1rem)" }} className="m-0 font-display font-semibold">Filipe Ramalho.</p>
      </div>
    </BusinessDocument>
  );
}

function OfferFormat() {
  return (
    <BusinessDocument format="offer" standard="A4 · DIN 5008 Form B" info={["AN-2026-001", "Datum", "E-Mail"]} sender="Absender · Straße 1 · PLZ Ort" recipient={["Kunde", "Straße 2", "PLZ Ort"]}>
      <p data-ci-offer-subject style={{ ...inkStyle, position: "absolute", top: "35%", ...documentTextEdges, fontSize: "clamp(0.625rem, 2.4cqw, 1rem)", fontWeight: 600 }} className="m-0 font-display">Angebot</p>
      <p data-ci-offer-salutation style={{ ...inkStyle, position: "absolute", top: "41%", ...documentTextEdges, fontSize: documentBodySize }} className="m-0">Sehr geehrte Damen und Herren,</p>
      <p data-ci-offer-intro style={{ ...inkStyle, position: "absolute", top: "45%", ...documentTextEdges, fontSize: documentBodySize }} className="m-0">Vielen Dank für Ihre Anfrage.</p>
      <div data-ci-offer-items style={{ position: "absolute", top: "52%", ...documentTextEdges }}>
        <DocumentLineItems items={documentItems} summary={[{ label: "Gesamt", amount: "1.240,00 €", emphasis: true }]} />
      </div>
      <p data-ci-offer-validity style={{ ...quietStyle, position: "absolute", bottom: "17%", ...documentTextEdges, fontSize: documentMetaSize }} className="m-0 font-mono">Gültig bis: 31. Dez 2026</p>
      <div data-ci-offer-signature style={{ ...inkStyle, position: "absolute", bottom: "6.734%", ...documentTextEdges, fontSize: documentBodySize }}>
        <p className="m-0">Mit freundlichen Grüßen</p>
        <p style={{ ...inkStyle, fontSize: "clamp(0.625rem, 2.4cqw, 1rem)" }} className="m-0 mt-1 font-display font-semibold">Filipe Ramalho.</p>
      </div>
    </BusinessDocument>
  );
}

function InvoiceFormat() {
  return (
    <BusinessDocument format="invoice" standard="A4 · DIN 5008 Form B" info={["RE-2026-001", "Datum", "Steuernummer"]} sender="Absender · Straße 1 · PLZ Ort" recipient={["Kunde", "Straße 2", "PLZ Ort"]}>
      <p data-ci-invoice-subject style={{ ...inkStyle, position: "absolute", top: "35%", ...documentTextEdges, fontSize: "clamp(0.625rem, 2.4cqw, 1rem)", fontWeight: 600 }} className="m-0 font-display">Rechnung</p>
      <p data-ci-invoice-intro style={{ ...inkStyle, position: "absolute", top: "41%", ...documentTextEdges, fontSize: documentBodySize }} className="m-0">Vielen Dank für Ihren Auftrag.</p>
      <div data-ci-invoice-items style={{ position: "absolute", top: "47%", ...documentTextEdges }}>
        <DocumentLineItems items={documentItems} summary={[{ label: "Zwischensumme", amount: "1.240,00 €" }, { label: "19 % MwSt.", amount: "235,60 €" }, { label: "Gesamtbetrag", amount: "1.475,60 €", emphasis: true }]} />
      </div>
      <div data-ci-invoice-payment style={{ ...quietStyle, position: "absolute", bottom: "6.734%", ...documentTextEdges, fontSize: documentMetaSize, lineHeight: 1.4 }}>
        <p className="m-0" style={inkStyle}>Zahlbar innerhalb von 14 Tagen</p>
        <p className="m-0">IBAN · BIC</p>
        <p className="m-0">Verwendungszweck: RE-2026-001</p>
      </div>
    </BusinessDocument>
  );
}

function LinkedInBanner() {
  return (
    <div data-ci-format="linkedin" data-ci-format-theme="dark" style={{ ...themeStyles.dark, containerType: "inline-size", aspectRatio: "1584 / 396", position: "relative", overflow: "hidden", display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 3fr)", columnGap: "clamp(0.5rem, 2cqw, 1.5rem)", alignItems: "center", border: previewBorder, padding: "clamp(0.5rem, 3cqw, 2.5rem)", backgroundColor: "var(--theme-paper)", color: "var(--theme-ink)" }}>
      <div data-ci-linkedin-profile-zone aria-hidden="true" className="min-w-0" />
      <div data-ci-linkedin-content style={{ position: "relative", zIndex: 1, textAlign: "right" }} className="min-w-0">
        <p style={{ ...inkStyle, fontSize: "clamp(0.75rem, 6cqw, 4.5rem)" }} className="m-0 font-display font-semibold leading-none tracking-tight">Filipe Ramalho.</p>
        <p style={{ ...inkStyle, fontSize: "clamp(0.5rem, 1.8cqw, 1.25rem)", marginTop: "clamp(0.125rem, 1cqw, 0.75rem)", marginLeft: "auto" }} className="m-0 max-w-[36ch] leading-snug">KI, liberale Politik und das Dazwischen.</p>
      </div>
    </div>
  );
}

const masterTypes = [
  { type: "title", label: "Titel" },
  { type: "section", label: "Abschnitt" },
  { type: "content", label: "Inhalt" },
  { type: "split", label: "Zwei Spalten" },
  { type: "quote", label: "Zitat" },
  { type: "closing", label: "Abschluss" },
] as const;

type MasterType = (typeof masterTypes)[number]["type"];

function MasterBody({ type }: { type: MasterType }) {
  let content: ReactNode = null;
  switch (type) {
    case "title":
      content = <>
        <p style={{ ...inkStyle, fontSize: "clamp(1.25rem, 6cqw, 3.5rem)" }} className="m-0 font-display font-semibold leading-none">Titel der Präsentation</p>
        <p style={{ ...quietStyle, fontSize: "clamp(0.5rem, 1.8cqw, 1rem)", marginTop: "clamp(0.35rem, 1.5cqw, 0.75rem)" }} className="m-0">Untertitel / Claim</p>
      </>;
      break;
    case "section":
      content = <>
        <span style={{ color: "var(--theme-primary)", fontSize: "clamp(0.625rem, 2cqw, 1rem)" }} className="font-mono">02</span>
        <p style={{ ...inkStyle, fontSize: "clamp(1.5rem, 7cqw, 4rem)", marginTop: "clamp(0.35rem, 1.5cqw, 0.75rem)" }} className="m-0 font-display font-semibold leading-none">Abschnitt</p>
      </>;
      break;
    case "content":
      content = <>
        <p style={{ ...inkStyle, fontSize: "clamp(1rem, 4cqw, 2rem)" }} className="m-0 font-display font-semibold leading-none">Inhalt</p>
        <AbstractLines widths={[100, 88, 94]} className="mt-4" />
      </>;
      break;
    case "split":
      return (
        <div data-ci-master-body style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", alignItems: "center", gap: "clamp(0.75rem, 3cqw, 2rem)", minHeight: 0 }}>
          <p style={{ ...inkStyle, fontSize: "clamp(1rem, 4cqw, 2rem)" }} className="m-0 font-display font-semibold leading-tight">Zwei Spalten</p>
          <AbstractLines widths={[100, 82, 92]} />
        </div>
      );
    case "quote":
      content = (
        <blockquote style={{ borderLeft: "2px solid var(--theme-primary)", paddingLeft: "clamp(0.75rem, 3cqw, 1.5rem)" }} className="m-0">
          <p style={{ ...inkStyle, fontSize: "clamp(1rem, 4.5cqw, 2.25rem)" }} className="m-0 font-display font-semibold leading-tight">Zitattext</p>
          <cite style={{ ...quietStyle, fontSize: "clamp(0.5rem, 1.5cqw, 0.875rem)", marginTop: "clamp(0.35rem, 1.5cqw, 0.75rem)" }} className="block not-italic">Quelle</cite>
        </blockquote>
      );
      break;
    case "closing":
      content = <>
        <p style={{ ...inkStyle, fontSize: "clamp(1.25rem, 6cqw, 3.5rem)" }} className="m-0 font-display font-semibold leading-none">Filipe Ramalho.</p>
        <p style={{ ...quietStyle, fontSize: "clamp(0.5rem, 1.8cqw, 1rem)", marginTop: "clamp(0.35rem, 1.5cqw, 0.75rem)" }} className="m-0">E-Mail · Web</p>
      </>;
      break;
  }
  return <div data-ci-master-body style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 0 }}>{content}</div>;
}

function MasterFooter({ label, index }: { label: string; index: number }) {
  return (
    <div data-ci-master-footer style={{ borderTop: "1px solid color-mix(in srgb, var(--theme-ink) 25%, transparent)", paddingTop: "clamp(0.25rem, 1cqw, 0.75rem)", display: "flex", justifyContent: "space-between", gap: "0.75rem", fontSize: "clamp(0.5rem, 1.5cqw, 0.875rem)" }}>
      <span style={quietStyle} className="font-mono uppercase tracking-wider">{label}</span>
      <span style={quietStyle} className="font-mono">{String(index + 1).padStart(2, "0")} / 06</span>
    </div>
  );
}

function MasterSlide({ type, label, index }: { type: MasterType; label: string; index: number }) {
  return (
    <article data-ci-master-slide={type} data-ci-master-index={index + 1} style={{ containerType: "inline-size", aspectRatio: "16 / 9", display: "grid", gridTemplateRows: "minmax(0, 1fr) auto", overflow: "hidden", border: previewBorder, padding: "clamp(0.75rem, 4cqw, 3rem)", backgroundColor: "var(--theme-paper)", color: "var(--theme-ink)" }}>
      <MasterBody type={type} />
      <MasterFooter label={label} index={index} />
    </article>
  );
}

function PresentationFormat({ mode }: { mode: "light" | "dark" }) {
  return (
    <div data-ci-format="presentation" data-ci-format-theme={mode} data-ci-master-deck={mode} style={{ ...themeStyles[mode] }} className="grid gap-5 sm:grid-cols-2">
      {masterTypes.map((master, index) => <MasterSlide key={master.type} type={master.type} label={master.label} index={index} />)}
    </div>
  );
}

function EmailSignature() {
  return (
    <div data-ci-format="email" style={{ maxWidth: "32rem", borderLeft: "2px solid var(--theme-primary)", paddingLeft: "1rem", color: "var(--theme-ink)" }}>
      <div style={{ borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 15%, transparent)", paddingBottom: "0.5rem" }}>
        <p style={inkStyle} className="m-0 font-display text-xl font-semibold leading-none">Filipe Ramalho.</p>
        <p style={quietStyle} className="m-0 mt-2 text-xs">Rolle / Funktion</p>
      </div>
      <div className="mt-3 grid gap-1 font-mono text-[11px]" style={quietStyle}>
        <span>E-Mail</span><span>Telefon</span><span>Web</span>
      </div>
    </div>
  );
}

export default function StyleguidePage() {
  return (
    <MainLayout
      pageTitle="Styleguide — Filipe Ramalho"
      description="Farben, Elemente, Textmarke, Typografie und Formate der visuellen Identität von filiperamalho.de."
      title="Styleguide."
      showFooter={false}
    >
      <div className="w-full">
        <p className="m-0 mt-8 max-w-[62ch] text-base leading-relaxed text-ink/80 sm:mt-10 sm:text-lg">
          Styleguide für filiperamalho.de: Definition der visuellen Sprache aus Farben und Typografie. Enthalten sind zudem Beispiele von Komponenten bis hin zu Briefen, Bannern, Angeboten und Rechnungen.
        </p>

        <div className="mt-10 sm:mt-16">
          <Section id="farben" title="Farben">
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {swatches.map((swatch) => (
                <article key={swatch.token} className="min-w-0" data-ci-swatch={swatch.token}>
                  <div className="h-24 w-full" style={{ backgroundColor: swatch.value, border: "1px solid oklch(0.5 0 0)" }} aria-hidden="true" />
                  <div className="mt-3">
                    <h3 className="m-0 text-sm font-semibold text-ink">{swatch.name}</h3>
                    <code className="mt-1 block break-all font-mono text-[11px] leading-relaxed text-ink-quiet">{swatch.token}</code>
                    <p className="m-0 mt-1 break-all font-mono text-[11px] leading-relaxed text-ink-quiet">{swatch.value}</p>
                    <p className="m-0 mt-2 text-xs leading-relaxed text-ink/70">{swatch.usage}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              <ThemePanel mode="light" />
              <ThemePanel mode="dark" />
            </div>
            <p className="mb-0 mt-6 max-w-[68ch] text-sm leading-relaxed text-ink-quiet">
              Im Dark Mode wechseln die Rollen: Primary wird Liberal Yellow, Paper wird Primary Blue und Ink wird Paper White. Die Vorschauen behalten ihr eigenes Farbschema, unabhängig vom Theme der Seite.
            </p>
          </Section>

          <Section id="elemente" title="Elemente">
            <PreviewSurface mode="light">
              <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
                <ElementGroup title="Links">
                  <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                    <span style={{ color: "var(--theme-primary)", textDecorationColor: "color-mix(in srgb, var(--theme-primary) 40%, transparent)" }} className="font-medium underline underline-offset-4">Primary Link</span>
                    <span style={{ color: "var(--theme-ink)", textDecorationColor: "var(--theme-ink-quiet)" }} className="font-medium underline underline-offset-4">Quiet Link</span>
                  </div>
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Unterstreichung und Offset entsprechen den tatsächlichen Textlinks. Die Beispiele sind bewusst nicht klickbar.</p>
                </ElementGroup>

                <ElementGroup title="Actions">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <button type="button" style={{ backgroundColor: "var(--theme-primary)", color: "var(--theme-paper)", outlineColor: "var(--theme-primary)" }} className={buttonClass}>Primary Action</button>
                    <button type="button" style={{ color: "var(--theme-ink)", textDecorationColor: "color-mix(in srgb, var(--theme-ink) 50%, transparent)", outlineColor: "var(--theme-primary)" }} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">Secondary Action</button>
                  </div>
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Mindestens 44px hoch, eckig und mit klarer Beschriftung. Die Buttons lösen keine Aktion aus.</p>
                </ElementGroup>

                <ElementGroup title="Content">
                  <article className="max-w-[68ch]">
                    <p style={quietStyle} className="m-0 font-mono text-[11px] uppercase tracking-wider">26. Dez 2026</p>
                    <h4 style={inkStyle} className="m-0 mt-2 font-display text-2xl leading-tight">Klare Hierarchie</h4>
                    <p style={inkStyle} className="m-0 mt-3 text-sm leading-relaxed">Abschnitte bündeln Metadaten, Titel, Text und eine eindeutige Aktion – ohne Kartencontainer.</p>
                    <span style={{ color: "var(--theme-primary)", textDecorationColor: "color-mix(in srgb, var(--theme-primary) 40%, transparent)" }} className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">Text lesen <span aria-hidden="true">→</span></span>
                  </article>
                </ElementGroup>

                <ElementGroup title="Formular">
                  <div className="space-y-6">
                    <label style={inkStyle} className={labelClass}>
                      <span>Name</span>
                      <input readOnly value="Filipe Ramalho" style={previewInputStyle} className={`${inputClass} placeholder:text-ink-quiet`} />
                    </label>
                    <label style={inkStyle} className={labelClass}>
                      <span>Nachricht</span>
                      <textarea readOnly value="Gut lesbarer Text mit ausreichendem Zeilenabstand." rows={4} style={previewInputStyle} className="min-h-32 w-full rounded-none px-3 py-3 text-base font-normal leading-relaxed focus-visible:outline-2 placeholder:text-ink-quiet" />
                    </label>
                  </div>
                </ElementGroup>

                <ElementGroup title="Weitere Inputs">
                  <div className="space-y-6">
                    <label style={inkStyle} className={labelClass}>
                      <span>Schriftart</span>
                      <span className="relative block">
                        <select defaultValue="dm-sans" style={previewInputStyle} className="min-h-11 w-full appearance-none rounded-none pl-3 pr-10 text-base font-normal focus-visible:outline-2">
                          <option value="dm-sans">DM Sans Variable</option>
                          <option value="tanker">Tanker</option>
                          <option value="dm-mono">DM Mono</option>
                        </select>
                        <svg aria-hidden="true" style={quietStyle} className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                      </span>
                    </label>
                    <label style={inkStyle} className="flex items-center gap-3 text-sm">
                      <input type="checkbox" defaultChecked style={{ accentColor: "var(--theme-primary)", outlineColor: "var(--theme-primary)" }} className="h-5 w-5 rounded-none focus-visible:outline-2 focus-visible:outline-offset-2" />
                      <span>Primary-Akzent verwenden</span>
                    </label>
                    <fieldset style={inkStyle} className="m-0 border-0 p-0">
                      <legend className="text-sm font-medium">Farbschema</legend>
                      <div className="mt-3 flex flex-wrap gap-5">
                        <label className="flex items-center gap-2 text-sm"><input type="radio" name="ci-theme" value="light" defaultChecked style={{ accentColor: "var(--theme-primary)", outlineColor: "var(--theme-primary)" }} className="h-4 w-4 focus-visible:outline-2 focus-visible:outline-offset-2" /> Light</label>
                        <label className="flex items-center gap-2 text-sm"><input type="radio" name="ci-theme" value="dark" style={{ accentColor: "var(--theme-primary)", outlineColor: "var(--theme-primary)" }} className="h-4 w-4 focus-visible:outline-2 focus-visible:outline-offset-2" /> Dark</label>
                      </div>
                    </fieldset>
                  </div>
                </ElementGroup>

                <ElementGroup title="Icons">
                  <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                    <IconSpecimen label="Navigation"><path d="M5 12h14m-6-6 6 6-6 6" /></IconSpecimen>
                    <IconSpecimen label="Bestätigen"><path d="m5 12 4 4L19 6" /></IconSpecimen>
                    <IconSpecimen label="Hinzufügen"><path d="M12 5v14M5 12h14" /></IconSpecimen>
                    <IconSpecimen label="Information"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></IconSpecimen>
                  </div>
                  <p style={quietStyle} className="mb-0 mt-5 text-sm leading-relaxed">24px-Raster, 1.8px Stroke und currentColor. Icons erhalten immer eine Textbeschriftung.</p>
                </ElementGroup>
              </div>
            </PreviewSurface>
          </Section>

          <Section id="teaser" title="Text-Teaser">
            <PreviewSurface mode="light">
              <div className="grid gap-10 lg:grid-cols-2">
                <ElementGroup title="Kompakte Zeile">
                  <TeaserRow post={teaserExamples.compact} variant="compact" />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Titel, Metadatum und Arrow teilen sich eine Zeile. Die Linie unten trennt den nächsten Text.</p>
                </ElementGroup>

                <ElementGroup title="Thema mit CTA">
                  <h4 style={inkStyle} className="m-0 font-display text-lg leading-none">Textgruppe</h4>
                  <div className="mt-3"><TeaserRow post={teaserExamples.topic} variant="topic" /></div>
                  <p style={inkStyle} className="m-0 mt-4 text-sm leading-relaxed">Kurze Beschreibung des Inhalts. Sie erklärt den Kontext, ohne die Hierarchie zu überladen.</p>
                  <div data-ci-cta style={{ borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 15%, transparent)" }} className="mt-4 flex flex-wrap items-center justify-between gap-3 py-4">
                    <span style={{ color: "var(--theme-primary)", textDecorationColor: "color-mix(in srgb, var(--theme-primary) 40%, transparent)" }} className="text-sm font-medium underline underline-offset-4">Alle Texte zum Thema</span>
                    <span aria-hidden="true" style={{ color: "var(--theme-primary)" }} className="text-sm">→</span>
                  </div>
                </ElementGroup>
              </div>

              <div className="mt-10">
                <ElementGroup title="Zitat">
                  <blockquote style={{ borderLeft: "2px solid var(--theme-primary)" }} className="m-0 pl-5">
                    <p style={inkStyle} className="m-0 font-display text-xl leading-snug sm:text-2xl">Zitattext mit eigener typografischer Gewichtung.</p>
                    <cite style={quietStyle} className="mt-4 block text-sm font-medium not-italic">Quelle</cite>
                  </blockquote>
                </ElementGroup>
              </div>
            </PreviewSurface>
          </Section>

          <Section id="raster" title="Linien & Abstände">
            <PreviewSurface mode="light">
              <div className="grid gap-10 lg:grid-cols-2">
                <ElementGroup title="Ruler unter Titeln">
                  <div data-ci-spacing-demo>
                    <div data-ci-title-rule style={{ position: "relative", paddingBottom: "8px", borderBottom: "1px solid var(--theme-ink)" }}>
                      <span style={inkStyle} className="font-display text-2xl leading-none">Titel</span>
                      <span style={{ ...quietStyle, position: "absolute", right: 0, bottom: "8px" }} className="font-mono text-[10px]">8 px</span>
                    </div>
                    <div data-ci-rule-space style={{ ...quietStyle, height: "32px", display: "flex", alignItems: "center" }} className="font-mono text-[10px]">32 px</div>
                    <p style={inkStyle} className="m-0 text-sm leading-relaxed">Inhalt</p>
                  </div>
                  <p style={quietStyle} className="mb-0 mt-5 text-sm leading-relaxed">Die Ruler steht direkt unter dem Titel. Der Abstand danach gehört zur Gruppe, nicht zur Linie.</p>
                </ElementGroup>

                <ElementGroup title="Abstandsskala">
                  <dl className="m-0">
                    {spacingScale.map((item) => (
                      <div key={item.label} style={{ borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 10%, transparent)" }} className="flex items-baseline justify-between gap-4 py-2">
                        <dt style={inkStyle} className="text-sm">{item.label}</dt>
                        <dd style={quietStyle} className="m-0 whitespace-nowrap font-mono text-xs">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </ElementGroup>
              </div>
              <p style={quietStyle} className="mb-0 mt-8 max-w-[68ch] text-sm leading-relaxed">Ruler strukturieren Titel und Zeilen. Sie ersetzen keine Card-Rahmen; Gruppen entstehen durch Titel, Ruler und konsistente Abstände.</p>
            </PreviewSurface>
          </Section>

          <Section id="textmark" title="Textmarke">
            <div className="grid gap-10 lg:grid-cols-2">
              <PreviewSurface mode="dark" className="flex min-h-72 items-center justify-center text-center">
                <p data-ci-textmark style={{ fontSize: "clamp(2.75rem, 6vw, 5.5rem)", color: "var(--theme-ink)" }} className="m-0 break-words font-display font-semibold leading-none tracking-tight">Filipe Ramalho.</p>
              </PreviewSurface>
              <div>
                <h3 style={{ borderBottom: "1px solid var(--theme-ink)" }} className="m-0 pb-2 font-display text-xl leading-none text-ink">Konstruktion</h3>
                <ul className="m-0 mt-6 list-none space-y-4 p-0 text-sm leading-relaxed text-ink/80">
                  <li>Tanker in Semibold, mit enger Laufweite und Tracking.</li>
                  <li>Der Punkt gehört zu Seitentiteln und zur großen Textmarke.</li>
                  <li>In kompakten Navigationslinks darf der Punkt entfallen.</li>
                  <li>Überall ausreichend Clear Space einplanen.</li>
                </ul>
              </div>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <PreviewSurface mode="light">
                <p data-ci-textmark-theme="light" style={inkStyle} className="m-0 font-display text-3xl font-semibold leading-none">Filipe Ramalho.</p>
                <p style={quietStyle} className="mb-0 mt-4 font-mono text-[11px] uppercase tracking-wider">Light</p>
              </PreviewSurface>
              <PreviewSurface mode="dark">
                <p data-ci-textmark-theme="dark" style={inkStyle} className="m-0 font-display text-3xl font-semibold leading-none">Filipe Ramalho.</p>
                <p style={quietStyle} className="mb-0 mt-4 font-mono text-[11px] uppercase tracking-wider">Dark</p>
              </PreviewSurface>
            </div>

            <PreviewSurface mode="light" className="mt-10">
              <div className="p-6 text-center" style={{ border: "1px dashed color-mix(in srgb, var(--theme-ink) 35%, transparent)" }}>
                <p style={inkStyle} className="m-0 font-display text-3xl font-semibold leading-none">Filipe Ramalho.</p>
              </div>
              <p style={quietStyle} className="mb-0 mt-6 text-center font-mono text-[11px] leading-relaxed">Clear Space: mindestens die Höhe des „F“ auf allen Seiten</p>
            </PreviewSurface>

            <PreviewSurface mode="light" className="mt-10">
              <div className="grid gap-8 sm:grid-cols-3">
                <div>
                  <p style={quietStyle} className="m-0 font-mono text-[11px] uppercase tracking-wider">Nicht verzerren</p>
                  <div className="mt-5 overflow-hidden"><p style={{ ...inkStyle, transform: "scaleX(1.25)", transformOrigin: "left" }} className="m-0 font-display text-2xl font-semibold leading-none">Filipe Ramalho.</p></div>
                </div>
                <div>
                  <p style={quietStyle} className="m-0 font-mono text-[11px] uppercase tracking-wider">Nicht unleserlich einfärben</p>
                  <p style={{ color: "var(--theme-base-liberal)" }} className="mb-0 mt-5 font-display text-2xl font-semibold leading-none">Filipe Ramalho.</p>
                </div>
                <div>
                  <p style={quietStyle} className="m-0 font-mono text-[11px] uppercase tracking-wider">Nicht die Schrift wechseln</p>
                  <p style={inkStyle} className="mb-0 mt-5 font-sans text-2xl font-bold leading-none">Filipe Ramalho.</p>
                </div>
              </div>
            </PreviewSurface>
          </Section>

          <Section id="typografie" title="Typografie">
            <PreviewSurface mode="light">
              <div className="grid gap-8 lg:grid-cols-3">
                <ElementGroup title="Tanker">
                  <p style={{ ...inkStyle, fontSize: "3rem" }} className="m-0 font-display font-semibold leading-none">Aa</p>
                  <p style={inkStyle} className="mb-0 mt-5 text-sm font-medium">Display & Textmarke</p>
                  <p style={quietStyle} className="mb-0 mt-1 font-mono text-[11px] leading-relaxed">400 / 600 · enge Führung</p>
                </ElementGroup>
                <ElementGroup title="DM Sans Variable">
                  <p style={{ ...inkStyle, fontSize: "3rem" }} className="m-0 font-sans font-normal leading-none">Aa</p>
                  <p style={inkStyle} className="mb-0 mt-5 text-sm font-medium">Text & UI</p>
                  <p style={quietStyle} className="mb-0 mt-1 font-mono text-[11px] leading-relaxed">400 / 500 / 600 · 1.5–1.75</p>
                </ElementGroup>
                <ElementGroup title="DM Mono">
                  <p style={{ ...inkStyle, fontSize: "3rem" }} className="m-0 font-mono leading-none">Aa</p>
                  <p style={inkStyle} className="mb-0 mt-5 text-sm font-medium">Meta & Code</p>
                  <p style={quietStyle} className="mb-0 mt-1 font-mono text-[11px] leading-relaxed">400 / 500 · Daten und Labels</p>
                </ElementGroup>
              </div>

              <div className="mt-10">
                <div aria-hidden="true" style={{ borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 20%, transparent)", color: "var(--theme-ink-quiet)" }} className="hidden gap-4 pb-2 font-mono text-[10px] uppercase tracking-wider sm:grid sm:grid-cols-4">
                  {["Rolle", "Einsatz", "Schrift und Größe", "Zeilenhöhe"].map((heading) => <span key={heading}>{heading}</span>)}
                </div>
                <dl aria-label="Typografische Skala" className="m-0 text-sm">
                  {typeScale.map((row) => (
                    <div key={row.role} style={{ borderBottom: "1px solid color-mix(in srgb, var(--theme-ink) 10%, transparent)" }} className="grid gap-3 py-4 sm:grid-cols-4 sm:gap-4 sm:py-3">
                      <dt style={inkStyle} className="font-medium">{row.role}</dt>
                      <dd className="m-0 grid gap-3 sm:contents">
                        <div className="grid grid-cols-3 gap-2 sm:block">
                          <span style={quietStyle} className="font-mono text-[10px] uppercase tracking-wider sm:sr-only">Einsatz</span>
                          <span style={inkStyle} className="col-span-2 break-words sm:col-span-1">{row.example}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 sm:block">
                          <span style={quietStyle} className="font-mono text-[10px] uppercase tracking-wider sm:sr-only">Schrift</span>
                          <span style={quietStyle} className="col-span-2 break-words font-mono text-xs sm:col-span-1">{row.specification}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 sm:block">
                          <span style={quietStyle} className="font-mono text-[10px] uppercase tracking-wider sm:sr-only">Zeilenhöhe</span>
                          <span style={quietStyle} className="col-span-2 break-words font-mono text-xs sm:col-span-1">{row.leading}</span>
                        </div>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-10 grid gap-8 sm:grid-cols-3">
                <ElementGroup title="Linksbündig"><p style={inkStyle} className="m-0 text-sm leading-relaxed">Fließtext bleibt linksbündig. Lange Wörter brechen kontrolliert um, statt große Lücken zu erzeugen.</p></ElementGroup>
                <ElementGroup title="68ch Measure"><p style={inkStyle} className="m-0 text-sm leading-relaxed">Lange Texte erhalten eine maximale Lesemaß von 68 Zeichen pro Zeile.</p></ElementGroup>
                <ElementGroup title="8 / 16 / 24 / 48"><p style={inkStyle} className="m-0 text-sm leading-relaxed">Abstände folgen einer kleinen Skala: kompakt in Komponenten, großzügig zwischen Sektionen.</p></ElementGroup>
              </div>
            </PreviewSurface>
          </Section>

          <Section id="formate" title="Formate">
            <PreviewSurface mode="light">
              <ElementGroup title="LinkedIn-Banner · 1584 × 396">
                <LinkedInBanner />
                <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Links bleibt die Zone für das Profilbild frei; Textmarke und Claim stehen rechtsbündig im 4:1-Format.</p>
              </ElementGroup>

              <div className="mt-10 grid gap-10 lg:grid-cols-2">
                <ElementGroup title="Brief · DIN 5008 Form B">
                  <LetterFormat />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">A4 nach DIN 5008:2020-03: 25 mm links, 20 mm rechts und unten, 85 × 45 mm Anschriftfeld mit Absender und Empfänger.</p>
                </ElementGroup>
                <ElementGroup title="E-Mail-Signatur">
                  <EmailSignature />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Kompakte Kontaktfläche mit Primary-Linie, Name, Funktion und Kontakt-Metadaten.</p>
                </ElementGroup>
              </div>

              <div className="mt-10 grid gap-10 lg:grid-cols-2">
                <ElementGroup title="Angebot · A4">
                  <OfferFormat />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">A4-Angebot mit Absender, Kunde, Positionsliste, Gesamtbetrag und Gültigkeitsdatum.</p>
                </ElementGroup>
                <ElementGroup title="Rechnung · A4">
                  <InvoiceFormat />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">A4-Rechnung mit Metadaten, Positionen, MwSt., Gesamtbetrag und Zahlungsangaben.</p>
                </ElementGroup>
              </div>

              <div className="mt-10 space-y-10">
                <ElementGroup title="Master Deck · Light">
                  <PresentationFormat mode="light" />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Sechs Master: Titel, Abschnitt, Inhalt, Zwei Spalten, Zitat und Abschluss.</p>
                </ElementGroup>
                <ElementGroup title="Master Deck · Dark">
                  <PresentationFormat mode="dark" />
                  <p style={quietStyle} className="mb-0 mt-4 text-sm leading-relaxed">Dieselben sechs Master in Dark.</p>
                </ElementGroup>
              </div>
            </PreviewSurface>
          </Section>
        </div>
      </div>
    </MainLayout>
  );
}
