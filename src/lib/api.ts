import { Song } from "@/context/PlayerContext";

const API_BASE = "https://jiosaavn-api-ivory.vercel.app";

function generateUniqueCover(songId: string, index = 0): string {
  return `https://picsum.photos/seed/${songId}_${index}/300`;
}

export async function fetchSongsByQuery(
  query: string,
  limit = 30,
  signal?: AbortSignal,
): Promise<Song[]> {
  try {
    const response = await fetch(
      `${API_BASE}/search/songs?query=${encodeURIComponent(query)}&limit=${limit}`,
      { signal },
    );
    if (!response.ok) throw new Error("Network response was not ok");
    const json = await response.json();

    if (json.data?.results) {
      const seenCovers = new Set<string>();
      return json.data.results.map((s: any, i: number) => mapApiSongToLocalSong(s, seenCovers, i));
    }
    return [];
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return [];
    console.error("Error fetching songs:", error);
    return [];
  }
}

export async function fetchFeaturedPlaylists(): Promise<any[]> {
  return [];
}

function getBestQualityImage(images: any[], songId: string, seenCovers: Set<string>, index: number): string {
  if (!images || images.length === 0) return generateUniqueCover(songId, index);
  const bestImage = images[images.length - 1];
  const url = bestImage.link || bestImage.url;
  if (!url) return generateUniqueCover(songId, index);
  if (seenCovers.has(url)) return generateUniqueCover(songId, index);
  seenCovers.add(url);
  return url;
}

function getBestAudioUrl(downloadUrls: any[]): string | undefined {
  if (!downloadUrls || downloadUrls.length === 0) return undefined;
  const bestAudio = downloadUrls[downloadUrls.length - 1];
  return bestAudio.url || bestAudio.link;
}

export function mapApiSongToLocalSong(apiSong: any, seenCovers?: Set<string>, index = 0): Song {
  let artistName = "Unknown Artist";
  if (apiSong.primaryArtists && typeof apiSong.primaryArtists === "string") {
    artistName = apiSong.primaryArtists;
  } else if (apiSong.artists?.primary?.length) {
    artistName = apiSong.artists.primary.map((a: any) => a.name).join(", ");
  } else if (apiSong.artists?.all?.length) {
    artistName = apiSong.artists.all.map((a: any) => a.name).join(", ");
  }

  artistName = artistName.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'");

  const albumName = apiSong.album?.name || "Unknown Album";

  return {
    id: apiSong.id,
    title: (apiSong.name || apiSong.title).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'"),
    artist: artistName,
    album: albumName.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'"),
    coverUrl: getBestQualityImage(apiSong.image, apiSong.id, seenCovers || new Set(), index),
    duration: apiSong.duration || 0,
    audioUrl: getBestAudioUrl(apiSong.downloadUrl),
  };
}
