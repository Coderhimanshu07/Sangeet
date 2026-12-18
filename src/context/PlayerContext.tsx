"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthContext";
import { getAudio } from "@/lib/audio";

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number;
  audioUrl?: string;
}

export type RepeatMode = "off" | "all" | "one";

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  playSong: (song: Song, newQueue?: Song[]) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  likedSongs: Song[];
  toggleLike: (song: Song) => void;
  isLiked: (songId: string) => boolean;
  shuffle: boolean;
  toggleShuffle: () => void;
  repeatMode: RepeatMode;
  cycleRepeatMode: () => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<Song[]>([]);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");

  // Load liked songs from Supabase (if logged in) or localStorage
  useEffect(() => {
    async function loadLikedSongs() {
      if (user) {
        const { data } = await supabase
          .from("liked_songs")
          .select("song_data")
          .eq("user_id", user.id);
        if (data) {
          setLikedSongs(data.map((row: any) => row.song_data as Song));
        }
      } else {
        setLikedSongs([]);
      }
      setIsLoaded(true);
    }
    loadLikedSongs();
  }, [user]);

  // Hard stop playback when logged out.
  useEffect(() => {
    if (!authLoading && !user) {
      setCurrentSong(null);
      setIsPlaying(false);
      setQueue([]);
      const audio = getAudio();
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
    }
  }, [user, authLoading]);

  // Save liked songs to localStorage as fallback when not logged in
  useEffect(() => {
    if (isLoaded && !user) {
      localStorage.setItem("melody_liked_songs", JSON.stringify(likedSongs));
    }
  }, [likedSongs, isLoaded, user]);

  const startSong = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    const audio = getAudio();
    if (audio && song.audioUrl) {
      audio.src = song.audioUrl;
      audio.load();
      audio.play().catch(() => {});
    }
  };

  const playSong = (song: Song, newQueue?: Song[]) => {
    if (!user && !authLoading) {
      router.push("/login");
      return;
    }
    if (newQueue) setQueue(newQueue);
    startSong(song);
  };

  const togglePlayPause = () => {
    if (currentSong) {
      const next = !isPlaying;
      setIsPlaying(next);
      const audio = getAudio();
      if (audio) {
        if (next) {
          audio.play().catch((e) => {
            if (e.name !== "AbortError") console.error("Playback error", e);
          });
        } else {
          audio.pause();
        }
      }
    }
  };

  const playNext = () => {
    if (!currentSong || queue.length === 0) return;
    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);

    if (repeatMode === "one") {
      const audio = getAudio();
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
      setIsPlaying(true);
      return;
    }

    if (shuffle) {
      const candidates = queue.filter((s) => s.id !== currentSong.id);
      const pool = candidates.length > 0 ? candidates : queue;
      const nextSong = pool[Math.floor(Math.random() * pool.length)];
      startSong(nextSong);
      return;
    }

    if (currentIndex !== -1 && currentIndex < queue.length - 1) {
      startSong(queue[currentIndex + 1]);
    } else if (repeatMode === "all" && queue.length > 0) {
      startSong(queue[0]);
    } else {
      setIsPlaying(false);
      const audio = getAudio();
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }
  };

  const playPrevious = () => {
    if (!currentSong || queue.length === 0) return;
    const audio = getAudio();
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    if (currentIndex > 0) {
      startSong(queue[currentIndex - 1]);
    } else if (repeatMode === "all" && queue.length > 0) {
      startSong(queue[queue.length - 1]);
    } else if (audio) {
      audio.currentTime = 0;
    }
  };

  const toggleShuffle = () => setShuffle((s) => !s);
  const cycleRepeatMode = () =>
    setRepeatMode((m) => (m === "off" ? "all" : m === "all" ? "one" : "off"));

  const toggleLike = useCallback(async (song: Song) => {
    setLikedSongs((prev) => {
      const exists = prev.find((s) => s.id === song.id);
      if (exists) {
        return prev.filter((s) => s.id !== song.id);
      } else {
        return [...prev, song];
      }
    });

    if (!user) return;

    const exists = likedSongs.some((s) => s.id === song.id);
    if (exists) {
      await supabase
        .from("liked_songs")
        .delete()
        .eq("user_id", user.id)
        .eq("song_id", song.id);
    } else {
      await supabase
        .from("liked_songs")
        .insert({ user_id: user.id, song_id: song.id, song_data: song });
    }
  }, [user, likedSongs]);

  const isLiked = (songId: string) => {
    return likedSongs.some((s) => s.id === songId);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        queue,
        playSong,
        togglePlayPause,
        playNext,
        playPrevious,
        likedSongs,
        toggleLike,
        isLiked,
        shuffle,
        toggleShuffle,
        repeatMode,
        cycleRepeatMode,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
};
