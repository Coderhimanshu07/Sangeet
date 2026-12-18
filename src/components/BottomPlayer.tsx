"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { usePlaylists } from "@/context/PlaylistContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "./Toast";
import { mountAudio } from "@/lib/audio";
import { NowPlayingView } from "./NowPlayingView";

export function BottomPlayer() {
  const { currentSong, isPlaying, togglePlayPause, playNext, playPrevious, toggleLike, isLiked } = usePlayer();
  const { playlists, addSongToPlaylist } = usePlaylists();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = React.useState(0);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [volume, setVolume] = React.useState(0.8);
  const [isMuted, setIsMuted] = React.useState(false);

  React.useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted, currentSong]);

  React.useEffect(() => {
    setProgress(0);
    setCurrentTime(0);
  }, [currentSong]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      setCurrentTime(current);
      if (duration > 0) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    playNext();
  };

  const formatTime = (time: number) => {
    if (!Number.isFinite(time) || time < 0) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const openNowPlaying = () => {
    if (currentSong) setShowNowPlaying(true);
  };

  const cover = currentSong?.coverUrl || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=100&q=80";

  return (
    <>
      <audio
        ref={(el) => {
          audioRef.current = el;
          mountAudio(el);
        }}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="auto"
      />

      {currentSong && (
        <>
          <div className="relative z-50 border-t border-white/10 bg-[#181818]/96 shadow-[0_-10px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            {/* Mobile / tablet mini-player */}
            <div
              className="md:hidden px-3 pt-2 pb-[max(0.7rem,env(safe-area-inset-bottom))]"
              onClick={openNowPlaying}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openNowPlaying();
                }
              }}
              aria-label="Open now playing"
            >
              <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
              </div>

              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-bg-highlight shadow-md">
                  <Image src={cover} alt={currentSong.title} fill className="object-cover" sizes="48px" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{currentSong.title}</p>
                  <p className="truncate text-xs text-text-subdued">{currentSong.artist}</p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(currentSong);
                    showToast(isLiked(currentSong.id) ? "Removed from Liked Songs" : "Added to Liked Songs");
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10"
                  aria-label={isLiked(currentSong.id) ? "Unlike" : "Like"}
                >
                  <Heart size={20} className={isLiked(currentSong.id) ? "fill-brand text-brand" : ""} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlayPause();
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform active:scale-95"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-0.5" />}
                </button>
              </div>
            </div>

            {/* Desktop / laptop player */}
            <div className="hidden h-24 items-center justify-between gap-4 px-4 md:flex md:px-6">
              <div
                className="group flex w-[30%] min-w-0 items-center gap-4 cursor-pointer"
                onClick={openNowPlaying}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openNowPlaying();
                  }
                }}
                aria-label="Open now playing"
              >
                <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md bg-bg-highlight shadow-md">
                  <Image src={cover} alt={currentSong.title} fill className="object-cover" sizes="56px" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <ChevronUp size={22} className="text-white" />
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white hover:underline">{currentSong.title}</p>
                  <p className="truncate text-xs text-text-subdued hover:underline">{currentSong.artist}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(currentSong);
                    showToast(isLiked(currentSong.id) ? "Removed from Liked Songs" : "Added to Liked Songs");
                  }}
                  className="ml-1 hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                  aria-label={isLiked(currentSong.id) ? "Unlike" : "Like"}
                >
                  <Heart size={18} className={isLiked(currentSong.id) ? "fill-brand text-brand" : "text-text-subdued hover:text-white"} />
                </button>
              </div>

              <div className="flex w-[40%] max-w-[640px] flex-col items-center">
                <div className="mb-2 flex items-center gap-5">
                  <button onClick={playPrevious} className="text-text-subdued transition-colors hover:text-white" aria-label="Previous">
                    <SkipBack size={20} fill="currentColor" />
                  </button>

                  <button
                    onClick={togglePlayPause}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                  </button>

                  <button onClick={playNext} className="text-text-subdued transition-colors hover:text-white" aria-label="Next">
                    <SkipForward size={20} fill="currentColor" />
                  </button>
                </div>

                <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-text-subdued">
                  <span className="w-9 text-right">{formatTime(currentTime)}</span>
                  <div
                    className="group flex h-4 flex-1 cursor-pointer items-center"
                    onClick={(e) => {
                      if (audioRef.current) {
                        const bounds = e.currentTarget.getBoundingClientRect();
                        const percent = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
                        const d = audioRef.current.duration || 0;
                        if (d > 0) audioRef.current.currentTime = percent * d;
                      }
                    }}
                    aria-label="Seek"
                    role="slider"
                    aria-valuemin={0}
                    aria-valuemax={Math.floor(currentSong.duration || 0)}
                    aria-valuenow={Math.floor(currentTime)}
                  >
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                      <div className="h-full rounded-full bg-white group-hover:bg-brand" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <span className="w-9">{formatTime(currentSong.duration || 0)}</span>
                </div>
              </div>

              <div className="flex w-[30%] min-w-0 items-center justify-end gap-3 text-text-subdued">
                {user && playlists.length > 0 && (
                  <div className="relative">
                    <button
                      onClick={() => setShowAddMenu((s) => !s)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10 hover:text-white"
                      title="Add to Playlist"
                      aria-label="Add to playlist"
                    >
                      <Plus size={20} />
                    </button>
                    {showAddMenu && (
                      <div
                        className="absolute bottom-full right-0 z-50 mb-2 min-w-[180px] overflow-hidden rounded-xl border border-white/10 bg-bg-elevated py-2 shadow-2xl"
                        onMouseLeave={() => setShowAddMenu(false)}
                      >
                        <span className="block px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-text-subdued/60">Add to playlist</span>
                        {playlists.map((pl) => (
                          <button
                            key={pl.id}
                            onClick={() => {
                              addSongToPlaylist(pl.id, currentSong);
                              setShowAddMenu(false);
                              showToast(`Added to "${pl.name}"`);
                            }}
                            className="w-full truncate px-3 py-2 text-left text-sm text-white transition-colors hover:bg-white/10"
                          >
                            {pl.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={openNowPlaying}
                  className="hidden xl:inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Open now playing"
                  title="Now playing"
                >
                  <ChevronUp size={20} />
                </button>

                <button onClick={() => setIsMuted((m) => !m)} className="transition-colors hover:text-white" aria-label={isMuted ? "Unmute" : "Mute"}>
                  {isMuted || volume === 0 ? <VolumeX size={20} /> : volume < 0.5 ? <Volume1 size={20} /> : <Volume2 size={20} />}
                </button>
                <div
                  className="group flex h-4 w-28 cursor-pointer items-center"
                  onClick={(e) => {
                    const bounds = e.currentTarget.getBoundingClientRect();
                    const percent = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
                    setVolume(percent);
                    if (percent > 0) setIsMuted(false);
                  }}
                  role="slider"
                  aria-label="Volume"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round((isMuted ? 0 : volume) * 100)}
                >
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-white group-hover:bg-brand" style={{ width: `${isMuted ? 0 : volume * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <NowPlayingView open={showNowPlaying} onClose={() => setShowNowPlaying(false)} />
        </>
      )}
    </>
  );
}
