import { MainLayout } from "@frontend/components/Layout";
import AppleMusicCollection from "@frontend/components/AppleMusicCollection";

export default function Playlist() {
  return (
    <MainLayout pageTitle="Lieblingssongs — Filipe Ramalho" title="Lieblingssongs.">
      <section aria-label="Lieblingssongs" className="mt-8">
        <AppleMusicCollection client:load />
      </section>
    </MainLayout>
  );
}
