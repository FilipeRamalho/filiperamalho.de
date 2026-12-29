import type { Book } from "@frontend/content";
import ImageDetails from "./ImageDetails";

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

export function enhanceHomepageBooks() {
  const container = document.querySelector<HTMLElement>("#homepage-books");
  if (!container) return;
  for (const book of shuffle(Array.from(container.children))) container.appendChild(book);
}

if (typeof document !== "undefined") enhanceHomepageBooks();

export default function HomepageBooks({ books }: { books: Book[] }) {
  return (
    <div id="homepage-books" className="grid grid-cols-3 gap-2 [&>[data-book-cover-item]:nth-child(n+10)]:hidden">
      {books.map((book) => (
        <div key={book.id} data-book-cover-item="">
          <ImageDetails caption={book.title}>
            <img data-book-cover="" src={book.coverUrl} alt={book.title} width={300} height={450} loading="lazy" className="aspect-2/3 w-full object-cover" />
          </ImageDetails>
        </div>
      ))}
    </div>
  );
}
