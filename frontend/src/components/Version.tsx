import type { ReactNode } from "react";

export function enhanceMotionVersions() {
  const article = document.querySelector<HTMLElement>("[data-motion-article]");
  const toggle = document.querySelector<HTMLElement>("[data-version-toggle]");
  if (!article) return;
  const versions = Array.from(article.querySelectorAll<HTMLElement>("[data-version]"));
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-version-tab]"));
  if (versions.length <= 1) {
    if (toggle) toggle.style.display = "none";
    return;
  }

  const selectVersion = (id: string) => {
    article.dataset.activeVersion = id;
    for (const version of versions) version.style.display = version.dataset.version === id ? "" : "none";
    for (const button of buttons) {
      const selected = button.dataset.toggle === id;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("border-liberal", selected);
      button.classList.toggle("text-ink", selected);
      button.classList.toggle("text-ink-quiet", !selected);
    }
  };
  if (toggle) toggle.style.display = "flex";
  for (const button of buttons) button.addEventListener("click", () => selectVersion(button.dataset.toggle ?? "angenommen"));
  selectVersion(versions.some((version) => version.dataset.version === "angenommen") ? "angenommen" : versions[0].dataset.version ?? "");
}

if (typeof document !== "undefined") enhanceMotionVersions();

export default function Version({ id, children }: { id: string; label?: string; children?: ReactNode }) {
  return <div data-version={id}>{children}</div>;
}
