import { Head } from "minista/head";
import { MainLayout } from "@frontend/components/Layout";
import ImageDetails from "@frontend/components/ImageDetails";

const pictureModules = import.meta.glob("../assets/img/*.jpeg", { eager: true, import: "default" }) as Record<string, string>;

const photographs = [
  { number: 40, place: "Mainz, 2026", phone: "iPhone 17 Pro" },
  { number: 39, place: "Mainz, 2026", phone: "iPhone 17 Pro" },
  { number: 32, place: "Bad Kreuznach, 2026", phone: "iPhone 17 Pro" },
  { number: 31, place: "Bad Kreuznach, 2026", phone: "iPhone 17 Pro" },
  { number: 38, place: "Mainz, 2026", phone: "iPhone 17 Pro" },
  { number: 37, place: "Mainz, 2026", phone: "iPhone 17 Pro" },
  { number: 36, place: "München, 2026", phone: "iPhone 13 Pro" },
  { number: 34, place: "München, 2026", phone: "iPhone 13 Pro" },
  { number: 33, place: "München, 2026", phone: "iPhone 13 Pro" },
  { number: 30, place: "Mainz, 2026", phone: "iPhone 13 Pro" },
  { number: 35, place: "Mainz, 2026", phone: "iPhone 13 Pro" },
  { number: 29, place: "Lisboa, 2025", phone: "iPhone 13 Pro" },
  { number: 28, place: "Lisboa, 2025", phone: "iPhone 13 Pro" },
  { number: 41, place: "Arruda dos Vinhos, 2025", phone: "iPhone 13 Pro" },
  { number: 27, place: "Arruda dos Vinhos, 2025", phone: "iPhone 13 Pro" },
  { number: 26, place: "Caparica, 2025", phone: "iPhone 13 Pro" },
  { number: 25, place: "Mainz, 2025", phone: "iPhone 13 Pro" },
  { number: 24, place: "Winningen, 2025", phone: "iPhone 13 Pro" },
  { number: 23, place: "Aveiro, 2025", phone: "iPhone 13 Pro" },
  { number: 22, place: "Parede, 2025", phone: "iPhone 13 Pro" },
  { number: 21, place: "Cascais, 2025", phone: "iPhone 13 Pro" },
  { number: 20, place: "Carcavelos, 2025", phone: "iPhone 13 Pro" },
  { number: 19, place: "Aveiro, 2025", phone: "iPhone 13 Pro" },
  { number: 18, place: "Ria de Aveiro, 2025", phone: "iPhone 13 Pro" },
  { number: 17, place: "Porto, 2025", phone: "iPhone 13 Pro" },
  { number: 16, place: "Coimbra, 2025", phone: "iPhone 13 Pro" },
  { number: 15, place: "Coimbra, 2025", phone: "iPhone 13 Pro" },
  { number: 14, place: "Coimbra, 2025", phone: "iPhone 13 Pro" },
  { number: 13, place: "Óbidos, 2025", phone: "iPhone 13 Pro" },
  { number: 12, place: "Mainz, 2025", phone: "iPhone 13 Pro" },
  { number: 11, place: "Hamburg, 2025", phone: "iPhone 13 Pro" },
  { number: 10, place: "Wiesbaden, 2025", phone: "iPhone 13 Pro" },
  { number: 9, place: "ICE, 2025", phone: "iPhone 13 Pro" },
  { number: 8, place: "Rheindürkheim, 2025", phone: "iPhone 13 Pro" },
  { number: 7, place: "Mainz, 2025", phone: "iPhone 13 Pro" },
  { number: 6, place: "Mainz, 2025", phone: "iPhone 13 Pro" },
  { number: 5, place: "Mainz, 2024", phone: "iPhone 13 Pro" },
  { number: 4, place: "Mainz, 2024", phone: "iPhone 13 Pro" },
  { number: 3, place: "Lisboa, 2024", phone: "iPhone 13 Pro" },
  { number: 2, place: "Lisboa, 2024", phone: "iPhone 13 Pro" },
  { number: 1, place: "Barreiro, 2024", phone: "iPhone 13 Pro" },
].map(photo => ({ ...photo, src: pictureModules[`../assets/img/${photo.number}.jpeg`] }));

export default function Gallery() {
  return <>
    <Head>
      <script type="module" src="/src/components/ImageDetails.tsx" />
    </Head>
    <MainLayout
    pageTitle="Bildergalerie — Filipe Ramalho"
    description="Photographs from ordinary streets and long tables — the small arrangements through which a city tells on itself."
    title="Bildergalerie."
  >
    <div className="mt-8 sm:mt-16">
      <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] sm:gap-8 sm:[&_button]:hover:scale-110 [&>div]:pb-0!">
        {photographs.map(photo => <div className="pb-12 sm:pb-0" key={photo.number}>
          <ImageDetails place={photo.place} phone={photo.phone}>
            <img src={photo.src} alt="Bild" />
          </ImageDetails>
        </div>)}
      </div>
    </div>
    </MainLayout>
  </>;
}
