import { Head } from "minista/head";
import { MainLayout } from "@frontend/components/Layout";
import ImageDetails from "@frontend/components/ImageDetails";
import { books } from "@frontend/content";

export default function Books() {
  return (
    <>
      <Head>
        <script type="module" src="/src/components/ImageDetails.tsx" />
      </Head>
      <MainLayout pageTitle="Bücher — Filipe Ramalho" title="Bücher.">
        <section aria-label="Book covers" className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {books.map((book) => (
            <ImageDetails key={book.id} caption={book.title}>
              <img
                src={book.coverUrl}
                alt={book.title}
                width={300}
                height={450}
                loading="lazy"
                className="aspect-[2/3] w-full object-cover"
              />
            </ImageDetails>
          ))}
        </section>
      </MainLayout>
    </>
  );
}
