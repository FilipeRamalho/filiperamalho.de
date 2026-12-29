import { useEffect, useRef, useState } from "react";
import { appleMusicTracks, type AppleMusicTrack } from "@frontend/content/music";

interface Props {
  compact?: boolean;
  limit?: number;
}

const categories = [...new Set(appleMusicTracks.map((track) => track.category))].sort((a, b) => a.localeCompare(b));

function normalize(value: string) {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function spotifySearchUrl(title: string, artist: string) {
  const spotifyTitle = title
    .replace(/\s*(?:\(|\[)?\s*feat(?:uring)?\.?\s+.*?(?:\)|\])?\s*$/i, "")
    .trim();
  const spotifyQuery = `track:"${spotifyTitle.replace(/"/g, '\\"')}" artist:"${artist.replace(/"/g, '\\"')}"`;
  return `https://open.spotify.com/search/${encodeURIComponent(spotifyQuery)}`;
}

export default function AppleMusicCollection({ compact = false, limit }: Props) {
  const [shuffledTracks, setShuffledTracks] = useState(() => appleMusicTracks);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<AppleMusicTrack | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setShuffledTracks(shuffle(appleMusicTracks));
  }, []);

  const visibleTracks = typeof limit === "number" ? shuffledTracks.slice(0, limit) : shuffledTracks;
  const normalizedQuery = normalize(search.trim());
  const filteredTracks = !compact && (normalizedQuery || genre)
    ? visibleTracks.filter((track) => {
        const matchesSearch = !normalizedQuery || normalize(`${track.title} ${track.artist}`).includes(normalizedQuery);
        const matchesGenre = !genre || track.category === genre;
        return matchesSearch && matchesGenre;
      })
    : visibleTracks;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedTrack && !dialog.open) {
      dialog.showModal();
    } else if (!selectedTrack && dialog.open) {
      dialog.close();
    }
  }, [selectedTrack]);

  return (
    <div data-apple-music-collection="" data-track-limit={compact ? limit : undefined}>
      {!compact && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="playlist-search">Search songs and artists</label>
          <input
            id="playlist-search"
            data-track-search=""
            type="search"
            placeholder="Search songs and artists"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            className="min-h-11 min-w-0 grow rounded-lg border border-ink/20 bg-paper px-3 text-base text-ink placeholder:text-ink-quiet focus-visible:outline-2 focus-visible:outline-primary"
          />
          <label className="sr-only" htmlFor="playlist-genre">Filter by genre</label>
          <select
            id="playlist-genre"
            data-track-genre=""
            value={genre}
            onChange={(event) => setGenre(event.currentTarget.value)}
            className="min-h-11 rounded-lg border border-ink/20 bg-paper px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            <option value="">All genres</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </div>
      )}
      {visibleTracks.length > 0 ? (
        <div data-track-grid="" className={compact ? "grid grid-cols-3 gap-1" : "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4"}>
          {visibleTracks.map((track) => {
            const matchesSearch = !normalizedQuery || normalize(`${track.title} ${track.artist}`).includes(normalizedQuery);
            const matchesGenre = !genre || track.category === genre;
            const hidden = !compact && (!matchesSearch || !matchesGenre);
            return (
              <article
                key={track.id}
                className="min-w-0"
                data-track-card=""
                data-track-title={track.title}
                data-track-artist={track.artist}
                data-track-category={track.category}
                hidden={hidden}
              >
                <button
                  type="button"
                  data-track-trigger=""
                  data-track-title={track.title}
                  data-track-artist={track.artist}
                  data-track-url={track.url}
                  aria-label={`Play ${track.title} by ${track.artist}`}
                  aria-haspopup="dialog"
                  onClick={() => setSelectedTrack(track)}
                  className="group block w-full cursor-pointer rounded-lg border-0 bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <img
                    src={track.artwork}
                    alt={`Album cover for ${track.title}`}
                    width={600}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="mb-2 aspect-square w-full rounded-lg object-cover transition-transform group-hover:scale-[1.02]"
                  />
                </button>
                {!compact && (
                  <>
                    <h3 className="m-0 truncate text-sm font-semibold text-ink sm:text-base">{track.title}</h3>
                    <p className="m-0 truncate text-sm text-ink-quiet">{track.artist}</p>
                  </>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-ink-quiet">Apple Music songs could not be loaded during this build.</p>
      )}
      <p data-track-no-results="" hidden={visibleTracks.length === 0 || filteredTracks.length > 0} className="text-sm text-ink-quiet">No songs match your search.</p>

      <dialog
        ref={dialogRef}
        data-track-player=""
        aria-label="Song details"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(92vw,34rem)] max-w-none overflow-y-auto rounded-xl border border-ink/15 bg-paper p-0 text-ink shadow-2xl backdrop:bg-black/70"
        onClose={() => setSelectedTrack(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="relative">
          <img data-player-artwork="" src={selectedTrack?.artwork} alt="" width={600} height={600} className="block aspect-square w-full object-cover" />
          <form method="dialog" className="absolute top-3 right-3">
            <button type="submit" aria-label="Close song details" className="grid size-10 place-items-center rounded-full bg-black/60 text-2xl text-white backdrop-blur hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white">×</button>
          </form>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <h2 data-player-title="" className="m-0 break-words font-display text-xl leading-tight sm:text-2xl">{selectedTrack?.title}</h2>
            <p data-player-artist="" className="m-0 break-words text-sm text-ink-quiet">{selectedTrack?.artist}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              data-player-link=""
              href={selectedTrack?.url}
              hidden={!selectedTrack}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >Apple Music</a>
            <a
              data-player-spotify=""
              href={selectedTrack ? spotifySearchUrl(selectedTrack.title, selectedTrack.artist) : undefined}
              hidden={!selectedTrack}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >Spotify</a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
