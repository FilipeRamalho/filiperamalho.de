type ThemePreference = "system" | "light" | "dark";

const themes: ThemePreference[] = ["system", "light", "dark"];
const themeIndicators: Record<ThemePreference, string> = {
  system: "🌗",
  light: "☀️",
  dark: "🌙",
};

export default function ThemeSwitcher({ floating = true }: { floating?: boolean }) {
  const buttonClass = floating
    ? "fixed right-4 top-4 z-50 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 p-2 font-sans text-white shadow-sm backdrop-blur hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:right-6 sm:top-6"
    : "inline-flex min-h-11 w-full items-center justify-between rounded-none border border-ink/20 bg-paper px-3 font-sans text-sm text-ink hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <button
      id="color-palette-switcher"
      type="button"
      aria-label="Color theme: system"
      className={buttonClass}
    >
      {!floating && <span className="text-xs font-medium">Farbschema</span>}
      <span id="color-theme-status" aria-hidden="true">
        {themeIndicators.system}
      </span>
    </button>
  );
}

export function enhanceThemeSwitchers() {
  const stored = localStorage.getItem("color-theme");
  let preference: ThemePreference = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

  const syncButton = (button: HTMLButtonElement) => {
    button.setAttribute("aria-label", `Color theme: ${preference}`);
    const status = button.querySelector<HTMLElement>("#color-theme-status");
    if (status) status.textContent = themeIndicators[preference];
  };

  const applyTheme = () => {
    const theme = preference === "system" ? (systemTheme.matches ? "dark" : "light") : preference;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("color-theme", preference);
    for (const button of document.querySelectorAll<HTMLButtonElement>("#color-palette-switcher")) syncButton(button);
  };

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("#color-palette-switcher");
    if (!button) return;
    preference = themes[(themes.indexOf(preference) + 1) % themes.length];
    applyTheme();
  });

  systemTheme.addEventListener("change", () => {
    if (preference === "system") applyTheme();
  });
  applyTheme();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches("#color-palette-switcher")) syncButton(node as HTMLButtonElement);
        for (const button of node.querySelectorAll<HTMLButtonElement>("#color-palette-switcher")) syncButton(button);
      }
    }
  });
  observer.observe(document, { childList: true, subtree: true });
}

if (typeof document !== "undefined") enhanceThemeSwitchers();
