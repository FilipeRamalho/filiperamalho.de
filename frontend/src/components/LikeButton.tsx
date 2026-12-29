import { useEffect, useRef } from "react";

export default function LikeButton({ slug }: { slug: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const heartRef = useRef<SVGSVGElement>(null);

  const setLikedState = (liked: boolean) => {
    heartRef.current?.setAttribute("fill", liked ? "currentColor" : "none");
    buttonRef.current?.classList.toggle("text-red-500", liked);
    buttonRef.current?.classList.toggle("border-red-500/30", liked);
  };

  useEffect(() => {
    let active = true;
    const likedAtKey = `liked-at:${slug}`;
    setLikedState(localStorage.getItem(likedAtKey) !== null);

    fetch(`/api/like?slug=${slug}`)
      .then((response) => response.json())
      .then(({ likes }) => {
        if (active && countRef.current) countRef.current.textContent = String(likes);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const throb = () => {
    heartRef.current?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.5)" },
        { transform: "scale(0.9)" },
        { transform: "scale(1.15)" },
        { transform: "scale(1)" },
      ],
      { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    countRef.current?.animate(
      [
        { transform: "scale(1)", opacity: "0.6" },
        { transform: "scale(1.25)", opacity: "1" },
        { transform: "scale(1)", opacity: "0.6" },
      ],
      { duration: 400, easing: "ease-out" },
    );
  };

  const postLike = async () => {
    localStorage.setItem(`liked-at:${slug}`, new Date().toISOString());
    setLikedState(true);
    throb();

    const current = parseInt(countRef.current?.textContent || "0");
    if (countRef.current) countRef.current.textContent = String(current + 1);

    const response = await fetch(`/api/like?slug=${slug}`, { method: "POST" });
    const { likes } = await response.json();
    if (countRef.current) countRef.current.textContent = String(likes);
  };

  return (
    <button
      ref={buttonRef}
      data-like-btn
      data-slug={slug}
      className="group inline-flex cursor-pointer select-none items-center gap-2 px-4 py-2 text-[15px] font-semibold"
      aria-label="Gefällt mir"
      onClick={postLike}
    >
      <svg
        ref={heartRef}
        data-like-heart
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span ref={countRef} data-like-count className="opacity-80">
        0
      </span>
    </button>
  );
}
