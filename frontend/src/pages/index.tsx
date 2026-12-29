import { Head } from "minista/head";
import { IndexLayout, formatPageTitle } from "@frontend/components/Layout";
import ImageDetails from "@frontend/components/ImageDetails";
import Icon from "@frontend/components/Icon";
import AppleMusicCollection from "@frontend/components/AppleMusicCollection";
import HomepageBooks from "@frontend/components/HomepageBooks";
import HomepageRecipes from "@frontend/components/HomepageRecipes";
import { EditorialLinkRow, EditorialTopicTeaser } from "@frontend/components/EditorialPosts";
import { books, posts, recipes } from "@frontend/content";
import Picture21 from "@assets/img/20.jpeg";
import Picture22 from "@assets/img/22.jpeg";
import Picture24 from "@assets/img/24.jpeg";
import ey from "@assets/logos/ey.svg";
import github from "@assets/logos/github.svg";
import instagram from "@assets/logos/instagram.svg";
import linkedin from "@assets/logos/linkedin.svg";

const links = [
  { href: "https://www.linkedin.com/in/fmdsr/", label: "LinkedIn", logo: linkedin },
  { href: "https://www.instagram.com/filipe_freiheit/", label: "Instagram", logo: instagram },
  { href: "https://github.com/FilipeRamalho", label: "Github", logo: github },
];

const photos = [
  { image: Picture21, place: "Aveiro, 2025", phone: "iPhone 13 Pro" },
  { image: Picture24, place: "Winningen, 2025", phone: "iPhone 13 Pro" },
  { image: Picture22, place: "Parede, 2025", phone: "iPhone 13 Pro" },
];

const machineLearningPosts = posts.filter((post) => post.tag === "Machine Learning").slice(0, 3);
const politicsPosts = posts.filter((post) => post.tag === "Politik").slice(0, 3);
const otherPosts = posts.filter((post) => post.tag !== "Machine Learning" && post.tag !== "Politik");

export default function Home() {
  return (
    <>
      <Head>
        <script type="module" src="/src/components/ImageDetails.tsx" />
        <script type="module" src="/src/components/HomepageBooks.tsx" />
        <script type="module" src="/src/components/HomepageRecipes.tsx" />
      </Head>
      <IndexLayout>
      <section id="hero" aria-labelledby="hero-title" className="relative isolate flex min-h-[28rem] h-[70svh] items-end overflow-hidden bg-ink sm:h-screen sm:min-h-[36rem]">
        <img src="/hero.jpeg" alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/60 to-black/40"></div>
        <div className="mx-auto w-full max-w-300 px-6 pb-12 sm:px-10 sm:pb-16 lg:pb-20">
          <h1 id="hero-title" className="m-0 max-w-[16ch] font-display text-[clamp(2.75rem,6vw,5.5rem)] font-semibold leading-[1] text-white">
            {formatPageTitle("Filipe Ramalho")}
          </h1>
          <p className="mt-5 max-w-[62ch] font-sans text-lg leading-relaxed text-white/90">
            Ich beschäftige mich mit KI, liberaler Politik und dem, was dazwischen liegt.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-sans text-sm">
            <a href="/contact" className="hidden! inline-flex h-11 items-center justify-center rounded-none bg-primary px-5 text-sm font-semibold leading-5 text-paper no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Projekt / Anfrage
            </a>
          </div>
        </div>
      </section>
      <main id="content" className="mx-auto w-full max-w-300 py-5 pl-5 pr-10 sm:p-10 sm:pt-16 pt-8 bg-paper">
        <div className="flex min-w-0 flex-col gap-y-12 xl:flex-row xl:items-start xl:gap-x-24 xl:gap-y-0">
          <div className="contents min-w-0 flex-col gap-12 xl:flex xl:flex-1">
            <div className="order-1 flex min-w-0 flex-col gap-10 xl:order-none">
              <section id="intro" className="relative flex flex-col gap-5">
                <p className="hyphens-auto text-center text-left">
                  Meine Mission: <b>Die Welt verbessern.</b>
                </p>
                <p className="hyphens-auto text-justify">
                  Freiheit und Innovation sind die wichtigsten Werkzeuge um positive Veränderungen in der Welt
                  herbeizuführen.
                </p>
                <p className="hyphens-auto text-justify">
                  Ich arbeite als AIOps-Berater bei
                  <Icon href="https://www.ey.com/de_de/services/ai" alt="EY Logo" src={ey} variant="home">
                    EY
                  </Icon>
                  und helfe Kunden dabei GenAI-Software für deren Betriebsalltag zu entwicklen.
                </p>
                <p className="hyphens-auto text-justify"> Darüber hinaus arbeite ich an einigen Hobbyprojekten, mein Blog und engagiere mich für mehr
                  liberale Politik in Deutschland.
                </p>
                <p>
                  Du kannst mich auf
                  <Icon href={links[0].href} alt="LinkedIn Logo" src={links[0].logo} variant="home">LinkedIn</Icon>
                  und
                  <Icon href={links[1].href} alt="Instagram Logo" src={links[1].logo} variant="home">Instagram</Icon>
                  erreichen. Oder dir meinen Code auf
                  <Icon href={links[2].href} alt="Github Logo" src={links[2].logo} variant="home">Github</Icon>
                  anschauen.
                </p>
              </section>
            </div>

            <section aria-label="Persönliches und mehr" className="relative contents gap-12 xl:flex xl:flex-col">
              <section id="personal" aria-label="Persönliches" className="relative order-5 xl:order-none">
                <h2 className="mb-3 border-b border-ink pb-1 font-display text-2xl leading-none"><span aria-hidden="true" className="mr-2">✨</span>Die persönliche Note</h2>
                <p className="hyphens-auto text-justify mb-5">
                  In meiner Freizeit programmiere ich gerne an Hobbyprojekten, fahre Fahrrad, schaue mir Star Trek an,
                  oder spiele Civilization. Wenn ich auf den Nerd-Turbo schalte, dann lese ich auch mal einige Policy
                  Papers durch. Zum Entspannen koche ich gerne.
                </p>
                <a className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary" href="/gallery">
                  Bildergalerie
                </a>
                <div className="flex flex-wrap content-center items-center justify-center py-10">
                  {photos.map((photo, index) => (
                    <div key={photo.place} className={index === 0 ? "rotate-8 hover:rotate-10" : index === 1 ? "-rotate-12 hover:-rotate-14" : "rotate-5 hover:rotate-7"}>
                      <ImageDetails place={photo.place} phone={photo.phone} className="w-40">
                        <img src={photo.image} alt={`Foto in ${photo.place}`} width={768} height={1024} className="h-auto w-40 rounded-xl" />
                      </ImageDetails>
                    </div>
                  ))}
                </div>
              </section>

              <section id="quote" aria-label="Zitat" className="order-6 min-w-0 -mt-8 pt-0 xl:order-none">
                <blockquote className="m-0 border-l-2 border-primary/60 pl-5">
                  <p className="m-0 font-display text-xl leading-snug text-ink sm:text-2xl">
                    It’s possible to commit no mistakes and still lose. That’s not a weakness, that is life.
                  </p>
                  <footer className="mt-4 text-sm font-medium text-ink-quiet">Jean-Luc Picard</footer>
                </blockquote>
              </section>

              <article id="books" aria-labelledby="books-heading" className="order-7 xl:order-none">
                <div className="mb-3 border-b border-ink pb-1">
                  <h2 id="books-heading" className="m-0 font-display text-2xl leading-none"><span aria-hidden="true" className="mr-2">📚</span>Bücher
                    <a className="text-lg ml-2 font-medium text-primary decoration-primary/40 underline-offset-4 hover:decoration-primary" href="/books">
                      Alle
                    </a>
                  </h2>
                </div>
                <HomepageBooks books={books.slice(0, 9)} />
              </article>

              <article id="cookbook" aria-labelledby="cookbook-heading" className="order-8 xl:order-none">
                <div className="mb-3 border-b border-ink pb-1">
                  <h2 id="cookbook-heading" className="m-0 font-display text-2xl leading-none"><span aria-hidden="true" className="mr-2">🍳</span>Kochbuch
                    <a className="text-lg ml-2 font-medium text-primary decoration-primary/40 underline-offset-4 hover:decoration-primary" href="/cookbook">
                      Alle
                    </a>
                  </h2>
                </div>
                <HomepageRecipes recipes={recipes} />
              </article>

              <article id="playlist" aria-labelledby="playlist-heading" className="order-9 xl:order-none">
                <div className="mb-3 border-b border-ink pb-1">
                  <h2 id="playlist-heading" className="m-0 font-display text-2xl leading-none"><span aria-hidden="true" className="mr-2">🎵</span>Playlist
                    <a className="text-lg ml-2 font-medium text-primary decoration-primary/40 underline-offset-4 hover:decoration-primary" href="/playlist">
                      Alle
                    </a>
                  </h2>
                </div>
                <AppleMusicCollection compact limit={6} client:visible />
              </article>
            </section>
          </div>

          <div className="contents min-w-0 flex-col gap-12 xl:flex xl:flex-1">
            <article id="work" className="order-2 min-w-0 xl:order-none">
              <h2 className="mb-3 border-b border-ink pb-1 font-display text-2xl leading-none text-ink"><span aria-hidden="true" className="mr-2">🤖</span>{" "}Machine Learning</h2>
              <p className="mb-4 hyphens-auto text-justify">
                Ich entwickle GenAI-Software, die sich in bestehende Systeme integriert
                und im Betriebsalltag einen echten Nutzen entfaltet.
              </p>
              <p className="mb-4 hyphens-auto text-justify">
                Software verbindet letztlich Daten und Funktionen aus verschiedenen Systemen miteinander.
                Gerade deshalb entwickle ich Software nach dem Data-Engineering-Prinzip.
                Dies umfasst den gesamten Stack, von der Postgres-Datenbank bis zum TypeScript- oder Rust-Frontend.
              </p>
              <p className="mb-4 hyphens-auto text-justify">
                Machine Learning ist jedoch weitaus mehr als nur GenAI, weshalb ich auch an
                Deep Learning und klassischen Modellen arbeite.
              </p>
              <p className="mb-4 hyphens-auto text-justify">
                Unabhängig davon, woran ich arbeite, achte ich gerne darauf, dass die
                User Experience stimmt und Monitoring und Tests frühzeitig eingeplant werden.
              </p>
              {machineLearningPosts.length > 0 && <EditorialTopicTeaser items={machineLearningPosts} topicHref="/themen/machine-learning" topicLinkLabel="Alle Texte zu Machine Learning" />}
              <a className="group flex w-full items-center justify-between gap-4 pt-2 pb-4 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base" href="/cv">
                <span className="underline decoration-primary/40 underline-offset-2 transition-colors group-hover:decoration-primary">Mein Lebenslauf</span>
                <span aria-hidden="true" className="inline-block shrink-0 text-primary transition-transform duration-150 group-hover:translate-x-1 group-focus-visible:translate-x-1">→</span>
              </a>
            </article>

            <article id="politics" className="order-3 min-w-0 xl:order-none">
              <h2 className="mb-3 border-b border-ink pb-1 font-display text-2xl leading-none text-ink"><span aria-hidden="true" className="mr-2">🏛️</span>{" "}Liberale Politik</h2>
              <p className="mb-4 hyphens-auto text-justify">
                Deutschland braucht mehr Freiheit. Deshalb arbeite ich daran, liberale Politik in Deutschland wieder
                glaubwürdiger zu machen.
              </p>
              <p className="mb-4 hyphens-auto text-justify">
                Ich schreibe über liberale Theorie, darüber, wie Reformen in Deutschland wieder
                möglich werden und wie wir unsere Bürgerrechte online und offline verteidigen.
              </p>
              <p className="mb-4 hyphens-auto text-justify">Als Landesprogrammatiker
                der Jungen Liberalen in Rheinland-Pfalz bringe ich meine Ideen in die Politik ein.
              </p>
              {politicsPosts.length > 0 && <EditorialTopicTeaser items={politicsPosts} topicHref="/themen/politik" topicLinkLabel="Alle Texte zu liberaler Politik" />}
              <a className="hidden group flex w-full items-center justify-between gap-4 pt-2 pb-4 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base" href="/motions">
                <span className="underline decoration-primary/40 underline-offset-2 transition-colors group-hover:decoration-primary">Anträge von mir</span>
                <span aria-hidden="true" className="inline-block shrink-0 text-primary transition-transform duration-150 group-hover:translate-x-1 group-focus-visible:translate-x-1">→</span>
              </a>
            </article>

            {otherPosts.length > 0 && (
              <section id="writing" aria-label="Andere Texte" className="order-4 min-w-0 xl:order-none">
                <h2 className="mb-3 border-b border-ink pb-1 font-display text-2xl leading-none text-ink"><span aria-hidden="true" className="mr-2">📝</span>{" "}Andere Texte{" "}
                  <a className="ml-2 font-sans text-base font-medium text-primary underline decoration-primary/40 underline-offset-2 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" href="/blog">Alle</a>
                </h2>
                <div className="mt-2">
                  {otherPosts.map((post, index) => (
                    <article key={post.slug} className={index >= 6 ? "hidden xl:block" : undefined}>
                      <EditorialLinkRow post={post} />
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
      </IndexLayout>
    </>
  );
}
