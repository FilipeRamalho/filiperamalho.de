const articleBase = `
  max-w-[68ch] font-sans text-ink hyphens-auto text-pretty [hyphenate-limit-chars:6_3_3] [font-kerning:normal] [font-variant-ligatures:common-ligatures]
  [&_a]:underline [&_a]:underline-offset-2 [&_a]:[overflow-wrap:anywhere]
  [&_strong]:font-semibold [&_strong]:text-ink
  [&_h1]:mt-10 [&_h1]:mb-4 [&_h1]:font-sans [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:tracking-tight [&_h1]:text-ink [&_h1]:first:mt-0
  [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-sans [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:tracking-tight [&_h2]:text-ink [&_h2]:first:mt-0
  [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:font-sans [&_h3]:text-xl [&_h3]:font-bold [&_h3]:leading-tight [&_h3]:tracking-tight [&_h3]:text-ink [&_h3]:first:mt-0
  [&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:font-sans [&_h4]:text-lg [&_h4]:font-bold [&_h4]:leading-tight [&_h4]:tracking-tight [&_h4]:text-ink [&_h4]:first:mt-0
  [&_h5]:mt-6 [&_h5]:mb-2 [&_h5]:font-sans [&_h5]:text-base [&_h5]:font-bold [&_h5]:leading-tight [&_h5]:tracking-tight [&_h5]:text-ink [&_h5]:first:mt-0
  [&_h6]:mt-6 [&_h6]:mb-2 [&_h6]:font-sans [&_h6]:text-sm [&_h6]:font-bold [&_h6]:leading-tight [&_h6]:tracking-tight [&_h6]:text-ink [&_h6]:first:mt-0
  [&_p]:my-5 [&_p]:first:mt-0 [&_p]:last:mb-0
  [&_ul]:my-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
  [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
  [&_li]:pl-1
  [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-ink-quiet
  [&_blockquote_p]:my-2
  [&_hr]:my-8 [&_hr]:border-ink/15
  [&_code]:rounded-[3px] [&_code]:bg-ink/5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[.9em]
  [&_h1]:text-left [&_h2]:text-left [&_h3]:text-left [&_h4]:text-left [&_h5]:text-left [&_h6]:text-left
  [&_li]:text-left [&_blockquote]:text-left [&_aside]:text-left [&_section]:text-left
  [&_aside]:my-6 [&_aside]:rounded-xl [&_aside]:border [&_aside]:border-ink/15 [&_aside]:bg-ink/5 [&_aside]:px-5 [&_aside]:py-4
  [&_aside_h3]:mt-0 [&_aside_h3]:mb-3 [&_aside_h3]:text-xs [&_aside_h3]:font-semibold [&_aside_h3]:uppercase [&_aside_h3]:tracking-wider [&_aside_h3]:text-ink-quiet
  [&_aside_ul]:my-0 [&_aside_ul]:list-disc [&_aside_ul]:space-y-2 [&_aside_ul]:pl-5
  [&_aside_li]:pl-1 [&_aside_li]:text-ink [&_aside_li]:marker:text-ink-quiet
  [&_section]:my-5
  [&_section_ul]:my-0 [&_section_ul]:grid [&_section_ul]:grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] [&_section_ul]:gap-3 [&_section_ul]:list-none [&_section_ul]:p-0
  [&_section_li]:m-0 [&_section_li]:rounded-xl [&_section_li]:border [&_section_li]:border-ink/15 [&_section_li]:bg-ink/5 [&_section_li]:p-4 [&_section_li]:text-center [&_section_li]:text-sm [&_section_li]:font-semibold
  [&_p[data-label]]:my-0 [&_p[data-label]]:text-left
  [&_p[data-label]>strong]:font-medium [&_p[data-label]>strong]:uppercase [&_p[data-label]>strong]:tracking-wide
`;

export const blogArticleClassName = `${articleBase}
  text-[18px] leading-[1.75] text-left
  [&_a]:text-primary [&_a]:decoration-primary/40 hover:[&_a]:decoration-primary
  [&_blockquote]:border-primary/60
`;

export const motionArticleClassName = `${articleBase}
  text-[17px] leading-[1.7] text-left md:text-justify
  [&_a]:text-liberal [&_a]:decoration-liberal/40 hover:[&_a]:decoration-liberal
  [&_blockquote]:border-liberal/60
`;

export const recipeArticleClassName = `
  font-sans text-base text-ink
  [&>section]:my-0 [&>section]:first:mb-8 [&>section]:last:mt-8
  [&_h2]:mb-3 [&_h2]:border-b [&_h2]:border-ink/15 [&_h2]:pb-2 [&_h2]:font-display [&_h2]:text-2xl
  [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:font-semibold [&_h2+h3]:mt-0
  [&_p]:my-0 [&>p]:mb-5 [&>p]:text-ink/75
  [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5
  [&_ol]:list-decimal [&_ol]:space-y-5 [&_ol]:pl-5
  [&_section:last-child_ul]:space-y-5
  [&_section_p]:mt-5 [&_section_p]:text-sm [&_section_p]:text-ink/60
`;
