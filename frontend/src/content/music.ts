import data from "../generated/apple-music.json";

export type AppleMusicTrack = {
  id: string;
  title: string;
  artist: string;
  category: string;
  url: string;
  artwork: string;
};

export const appleMusicTracks = data as AppleMusicTrack[];
