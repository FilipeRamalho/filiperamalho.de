import type { ReactNode } from "react";
import appleLogo from "@assets/logos/apple.svg";

type ImageDetailsProps = {
  place?: string;
  phone?: string;
  caption?: string;
  className?: string;
  children?: ReactNode;
};

export default function ImageDetails({ place, phone, caption, className = "", children }: ImageDetailsProps) {
  const captionText = caption ?? place;
  const triggerLabel = caption ? `View ${caption}` : `View photo from ${place}, taken with ${phone}`;

  return (
    <div className={["relative min-w-0", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        data-image-details-trigger
        data-caption={captionText}
        data-phone={phone ?? ""}
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        className="group relative block w-full overflow-hidden rounded-lg bg-inset select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black active:scale-[0.96]"
      >
        <div className="relative overflow-hidden [&_img]:w-full [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-[1.035]">
          {children}
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
        <div className="absolute right-3 bottom-3 left-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <div className="flex max-w-full flex-col items-start gap-1 text-left text-white">
            <p className="m-0 max-w-full break-words text-xs font-bold leading-tight">{captionText}</p>
            {phone && (
              <p className="m-0 flex items-center gap-1 text-xs font-medium leading-tight">
                <img src={appleLogo} alt="Apple Logo" height={12} width={12} className="inline-block shrink-0" />
                <span>{phone}</span>
              </p>
            )}
          </div>
        </div>
      </button>
      <dialog
        data-image-details-dialog
        aria-label={captionText}
        className="m-auto max-h-[calc(100dvh-2rem)] max-w-[min(96vw,64rem)] overflow-y-auto rounded-xl border border-white/20 bg-black p-0 text-white shadow-2xl backdrop:bg-black/75"
      >
        <div className="relative flex flex-col">
          <form method="dialog" className="absolute top-3 right-3 z-10">
            <button
              type="submit"
              aria-label="Close image"
              className="grid h-10 w-10 place-items-center rounded-full bg-black/70 text-2xl text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-white"
            >
              ×
            </button>
          </form>
          <img data-popup-image alt="" className="max-h-[calc(100dvh-8rem)] max-w-full object-contain" />
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-black/90 px-4 py-3">
            <p data-popup-caption className="m-0 break-words text-sm font-semibold" />
            {phone && (
              <p className="m-0 inline-flex items-center gap-1 text-xs">
                <img src={appleLogo} alt="Apple Logo" height={12} width={12} className="inline-block shrink-0" />
                <span data-popup-phone />
              </p>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}

function openImageDialog(trigger: HTMLButtonElement) {
  const popup = trigger.parentElement?.querySelector<HTMLDialogElement>("[data-image-details-dialog]");
  const sourceImage = trigger.querySelector<HTMLImageElement>("img");
  const popupImage = popup?.querySelector<HTMLImageElement>("img[data-popup-image]");
  const popupCaption = popup?.querySelector<HTMLElement>("[data-popup-caption]");
  if (!popup || !sourceImage || !popupImage || !popupCaption) return;

  popupImage.src = sourceImage.currentSrc || sourceImage.src;
  popupImage.alt = sourceImage.alt;
  const sourceWidth = Number(sourceImage.getAttribute("width")) || sourceImage.naturalWidth || sourceImage.width;
  const sourceHeight = Number(sourceImage.getAttribute("height")) || sourceImage.naturalHeight || sourceImage.height;
  if (sourceWidth && sourceHeight) {
    popupImage.width = sourceWidth;
    popupImage.height = sourceHeight;
    popupImage.style.aspectRatio = `${sourceWidth} / ${sourceHeight}`;
    popupImage.style.width = "auto";
    popupImage.style.height = "auto";
  }
  popupCaption.textContent = trigger.dataset.caption ?? "";
  const popupPhone = popup.querySelector<HTMLElement>("[data-popup-phone]");
  if (popupPhone) popupPhone.textContent = trigger.dataset.phone ?? "";
  popup.showModal();
}

export function enhanceImageDialogs() {
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLButtonElement>("[data-image-details-trigger]");
    if (trigger) {
      openImageDialog(trigger);
      return;
    }
    const dialog = event.target.closest<HTMLDialogElement>("[data-image-details-dialog]");
    if (dialog && event.target === dialog) dialog.close();
  });
}

if (typeof document !== "undefined") enhanceImageDialogs();
