/// <reference lib="es2024" />
import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const defaultAppleMusicPlaylistUrl =
  "https://music.apple.com/de/playlist/favourite-songs/pl.u-LdbqzzdIx3maGez";

export type AppleMusicTrack = {
  id: string;
  title: string;
  artist: string;
  category: string;
  url: string;
  artworkUrl: string;
  artwork: string;
};

export type PublicAppleMusicTrack = Omit<AppleMusicTrack, "artworkUrl">;

type AppleMusicAttributes = {
  name?: unknown;
  artistName?: unknown;
  url?: unknown;
  genreNames?: unknown;
  artwork?: { url?: unknown };
};

type AppleMusicNode = Record<string, unknown>;

async function getAppleMusicWebToken($: CheerioAPI, playlistUrl: string): Promise<string> {
  const scriptPath = $("script[src*='/assets/index~']").first().attr("src");
  if (!scriptPath) throw new Error("Apple Music web app bundle was not found");

  const scriptUrl = new URL(scriptPath, playlistUrl);
  if (scriptUrl.origin !== new URL(playlistUrl).origin) {
    throw new Error("Unexpected Apple Music app bundle host");
  }

  const response = await fetch(scriptUrl, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Apple Music web app bundle returned ${response.status}`);

  const bundle = await response.text();
  const tokenVariable = bundle.match(/developerToken:([\w$]+)/)?.[1];
  if (!tokenVariable) throw new Error("Apple Music web token variable was not found");

  const tokenMarker = `${tokenVariable}="`;
  const tokenStart = bundle.indexOf(tokenMarker);
  if (tokenStart < 0) throw new Error("Apple Music web token was not found");

  const token = bundle.slice(tokenStart + tokenMarker.length).split('"', 1)[0];
  if (token.split(".").length !== 3) throw new Error("Apple Music web token was invalid");
  return token;
}

export async function getAppleMusicTracks(
  playlistUrl = defaultAppleMusicPlaylistUrl,
): Promise<AppleMusicTrack[]> {
  const response = await fetch(playlistUrl, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Apple Music returned ${response.status}`);

  const $ = cheerio.load(await response.text());
  const serializedData = $("#serialized-server-data").text();
  if (!serializedData) throw new Error("Apple Music playlist data was not found");

  const pageData: unknown = JSON.parse(serializedData);
  const tracks: AppleMusicTrack[] = [];
  const seen = new Set<string>();
  const paginationUrls = new Set<string>();

  const addTrack = (
    id: string,
    title: string,
    artist: string,
    url: string,
    artworkUrl: string,
    category = "Uncategorized",
  ) => {
    if (seen.has(id)) return;
    seen.add(id);
    tracks.push({
      id,
      title,
      artist,
      category,
      url,
      artworkUrl: artworkUrl.replace("{w}", "600").replace("{h}", "600").replace("{f}", "jpg"),
      artwork: `/apple-music-covers/${id}.jpg`,
    });
  };

  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;

    const item = value as AppleMusicNode;
    if (item.$kind === "PlaylistPaginationIntent" && typeof item.url === "string") {
      paginationUrls.add(item.url);
    }

    const apiAttributes = item.attributes as AppleMusicAttributes | undefined;
    if (
      item.type === "songs" &&
      typeof item.id === "string" &&
      typeof apiAttributes?.name === "string" &&
      typeof apiAttributes.url === "string" &&
      typeof apiAttributes.artwork?.url === "string"
    ) {
      const genreNames = Array.isArray(apiAttributes.genreNames) ? apiAttributes.genreNames : [];
      const genres = genreNames.filter((genre: unknown): genre is string => typeof genre === "string");
      const category = genres.find((genre) => !["Musik", "Music"].includes(genre)) ?? genres[0] ?? "Uncategorized";
      addTrack(
        item.id,
        apiAttributes.name,
        typeof apiAttributes.artistName === "string" ? apiAttributes.artistName : "",
        apiAttributes.url,
        apiAttributes.artwork.url,
        category,
      );
    }

    if (typeof item.id === "string" && item.id.startsWith("track-lockup - ") && typeof item.title === "string") {
      const descriptor = item.contentDescriptor as
        | { identifiers?: { storeAdamID?: unknown }; url?: unknown }
        | undefined;
      const artworkInfo = item.artwork as { dictionary?: { url?: unknown } } | undefined;
      const id = descriptor?.identifiers?.storeAdamID;
      const artwork = artworkInfo?.dictionary?.url;
      const subtitleLinks = Array.isArray(item.subtitleLinks) ? item.subtitleLinks : [];
      const artist = subtitleLinks
        .flatMap((link: unknown) => {
          if (!link || typeof link !== "object") return [];
          const title = (link as Record<string, unknown>).title;
          return typeof title === "string" ? [title] : [];
        })
        .join(", ");

      if (typeof id === "string" && typeof descriptor?.url === "string" && typeof artwork === "string" && !seen.has(id)) {
        addTrack(id, item.title, artist, descriptor.url, artwork);
      }
    }

    Object.values(item).forEach(visit);
  };

  visit(pageData);
  const token = await getAppleMusicWebToken($, playlistUrl);
  let nextUrl = paginationUrls.values().next().value as string | undefined;
  if (nextUrl) {
    const requestedPages = new Set<string>();

    while (nextUrl) {
      const apiUrl = new URL(nextUrl, "https://amp-api.music.apple.com");
      if (apiUrl.origin !== "https://amp-api.music.apple.com") {
        throw new Error("Unexpected Apple Music pagination host");
      }
      if (requestedPages.has(apiUrl.href)) throw new Error("Apple Music repeated a pagination URL");
      requestedPages.add(apiUrl.href);

      const pageResponse = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          Origin: "https://music.apple.com",
          Referer: playlistUrl,
        },
        signal: AbortSignal.timeout(15_000),
      });
      if (!pageResponse.ok) throw new Error(`Apple Music pagination returned ${pageResponse.status}`);

      const page = (await pageResponse.json()) as { data?: unknown; next?: unknown };
      if (!Array.isArray(page.data)) throw new Error("Apple Music pagination response had no tracks");
      visit(page.data);
      nextUrl = typeof page.next === "string" ? page.next : undefined;
    }
  }

  const tracksById = new Map(tracks.map((track) => [track.id, track]));
  const needsGenres = tracks.filter((track) => track.category === "Uncategorized");
  for (let start = 0; start < needsGenres.length; start += 100) {
    const batch = needsGenres.slice(start, start + 100);
    const apiUrl = new URL("/v1/catalog/de/songs", "https://amp-api.music.apple.com");
    apiUrl.searchParams.set("ids", batch.map((track) => track.id).join(","));
    apiUrl.searchParams.set("l", "de-DE");

    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Origin: "https://music.apple.com",
        Referer: playlistUrl,
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Apple Music genre lookup returned ${response.status}`);

    const payload = (await response.json()) as {
      data?: { id?: string; attributes?: { genreNames?: unknown } }[];
    };
    for (const song of payload.data ?? []) {
      if (typeof song.id !== "string") continue;
      const track = tracksById.get(song.id);
      const genreNames = song.attributes?.genreNames;
      if (!track || !Array.isArray(genreNames)) continue;

      const genres = genreNames.filter((genre: unknown): genre is string => typeof genre === "string");
      track.category = genres.find((genre) => !["Musik", "Music"].includes(genre)) ?? genres[0] ?? "Uncategorized";
    }
  }

  if (tracks.length === 0) throw new Error("No Apple Music tracks were found in the public playlist");
  return tracks;
}

async function downloadCover(track: AppleMusicTrack, stagedCoversDirectory: string): Promise<void> {
  const outputPath = resolve(stagedCoversDirectory, `${track.id}.jpg`);
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(track.artworkUrl, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`Apple Music artwork returned ${response.status}`);
      await writeFile(outputPath, new Uint8Array(await response.arrayBuffer()));
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        const { promise, resolve: resolveDelay } = Promise.withResolvers<void>();
        setTimeout(resolveDelay, attempt * 500);
        await promise;
      }
    }
  }

  throw new Error(`Failed to download cover for ${track.title}`, { cause: lastError });
}

export async function syncAppleMusic(
  root: string,
  playlistUrl = defaultAppleMusicPlaylistUrl,
): Promise<PublicAppleMusicTrack[]> {
  const coversDirectory = resolve(root, "public/apple-music-covers");
  const stagedCoversDirectory = resolve(root, "frontend/.tmp/apple-music-covers-staged");
  const generatedDataPath = resolve(root, "frontend/src/generated/apple-music.json");
  const tracks = await getAppleMusicTracks(playlistUrl);

  await rm(stagedCoversDirectory, { recursive: true, force: true });
  await mkdir(stagedCoversDirectory, { recursive: true });

  for (let start = 0; start < tracks.length; start += 8) {
    await Promise.all(tracks.slice(start, start + 8).map((track) => downloadCover(track, stagedCoversDirectory)));
  }

  await rm(coversDirectory, { recursive: true, force: true });
  await rename(stagedCoversDirectory, coversDirectory);
  await mkdir(resolve(root, "frontend/src/generated"), { recursive: true });
  const publicTracks = tracks.map(({ id, title, artist, category, url, artwork }) => ({
    id,
    title,
    artist,
    category,
    url,
    artwork,
  }));
  await writeFile(generatedDataPath, `${JSON.stringify(publicTracks, null, 2)}\n`);
  return publicTracks;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(import.meta.dirname, "../..");

  try {
    const tracks = await syncAppleMusic(root);
    console.log(`Synced ${tracks.length} Apple Music tracks and downloaded their covers.`);
  } catch (error) {
    console.error("Unable to sync Apple Music playlist:", error);
    process.exitCode = 1;
  }
}
