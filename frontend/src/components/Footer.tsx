export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mx-auto w-full max-w-300 bg-paper px-5 py-8 text-ink sm:px-10 sm:py-5">
      <div className="flex flex-col gap-5 border-t border-ink/15 pt-5 text-sm leading-relaxed text-ink-quiet sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-2 sm:border-ink-quiet sm:pt-4 sm:leading-5">
        <div className="flex flex-col gap-0 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-2">
          <p className="m-0">© {year} Filipe Ramalho · Mainz</p>
          <a className="w-fit font-medium text-ink underline decoration-ink-quiet underline-offset-4 hover:decoration-ink sm:font-normal" href="/impressum">
            Impressum
          </a>
        </div>
        <p className="m-0 max-w-[36ch] sm:max-w-none">
          <span className="block sm:inline">Fragen, Ideen oder einfach Hallo?</span>{" "}
          <a className="mt-0 inline-block break-words font-medium text-ink underline decoration-ink-quiet underline-offset-4 hover:decoration-ink sm:inline sm:font-normal" href="mailto:hello@filiperamalho.de">
            hello@filiperamalho.de
          </a>
        </p>
      </div>
    </footer>
  );
}
