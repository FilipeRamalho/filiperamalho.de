import type { ReactNode } from "react";

type IconProps = {
  href: string;
  alt: string;
  src: string;
  variant?: string;
  children?: ReactNode;
};

export default function Icon({ href, alt, src, variant, children }: IconProps) {
  return (
    <>
      {" "}
      <a href={href} className={`text-nowrap whitespace-nowrap group ${variant ?? ""}`}>
        {" "}
        <img
          alt={alt}
          src={src}
          className="h-4 w-4 scale-130 ml-1 mr-0.5 align-text-top transition-all duration-100 ease-in-out group-hover:scale-150 group-hover:rotate-10 inline-block border border-gray-700 p-[.1rem] rounded"
        />
        {" "}
        <span className="font-medium underline decoration-gray-400 underline-offset-2 group-hover:decoration-black transition duration-200 ease-out">
          {" "}
          {children}
        </span>
      </a>
      {" "}
    </>
  );
}
