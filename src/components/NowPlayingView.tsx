"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  Heart,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Shuffle,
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
import { getAudio } from "@/lib/audio";

interface NowPlayingViewProps {
  open: boolean;
  onClose: () => void;
}

function formatTime(time: number) {
  if (!Number.isFinite(time) || time < 0) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function NowPlayingView({ open, onClose }: NowPlayingViewProps) {
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    playNext,
    playPrevious,
    toggleLike,
    isLiked,
    shuffle,
    toggleShuffle,
    repeatMode,
    cycleRepeatMode,
  } = usePlayer();
  const { playlists, addSongToPlaylist } = usePlaylists();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(open);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(currentSong?.duration || 0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
      return;
    }
    setVisible(false);
    const t = window.setTimeout(() => setMounted(false), 280);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, mounted]);

  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;

    const sync = () => {
      const d = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : currentSong?.duration || 0;
      const c = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      setCurrentTime(c);
      setDuration(d);
      setProgress(d > 0 ? (c / d) * 100 : 0);
      setVolume(audio.volume);
      setIsMuted(audio.muted || audio.volume === 0);
    };

    sync();
    audio.addEventListener("timeupdate", sync);
    audio.addEventListener("loadedmetadata", sync);
    audio.addEventListener("volumechange", sync);
    audio.addEventListener("durationchange", sync);
    return () => {
      audio.removeEventListener("timeupdate", sync);
      audio.removeEventListener("loadedmetadata", sync);
      audio.removeEventListener("volumechange", sync);
      audio.removeEventListener("durationchange", sync);
    };
  }, [currentSong, mounted, open]);

  if (!mounted || !currentSong) return null;

  const liked = isLiked(currentSong.id);

  const seek = (clientX: number, bounds: DOMRect) => {
    const audio = getAudio();
    if (!audio) return;
    const d = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : currentSong.duration || 0;
    if (!d) return;
    const percent = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    audio.currentTime = percent * d;
    setCurrentTime(audio.currentTime);
    setProgress(percent * 100);
  };

  const setVolumeFromPointer = (clientX: number, bounds: DOMRect) => {
    const audio = getAudio();
    if (!audio) return;
    const percent = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    audio.volume = percent;
    audio.muted = percent === 0;
    setVolume(percent);
    setIsMuted(percent === 0);
  };

  const toggleMute = () => {
    const audio = getAudio();
    if (!audio) return;
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      audio.volume = volume > 0 ? volume : 0.6;
      setIsMuted(false);
      setVolume(audio.volume);
    } else {
      audio.muted = true;
      setIsMuted(true);
    }
  };

  const cycleRepeat = () => {
    cycleRepeatMode();
    const next = repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off";
    showToast(next === "off" ? "Repeat off" : next === "all" ? "Repeat all" : "Repeat one");
  };

  const cover = currentSong.coverUrl || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=900&q=80";

  return (
    <div
      className="fixed inset-0 z-[120] flex flex-col overflow-hidden bg-[#121212] text-white"
      style={{
        animation: `${visible ? "nowPlayingIn" : "nowPlayingOut"} 280ms cubic-bezier(0.2, 0.9, 0.2, 1) forwards`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image src={cover} alt="" fill className="scale-125 object-cover opacity-30 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-[#121212]/90 to-[#121212]" />
      </div>

      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col px-4 pb-6 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 md:px-8 lg:px-10">
        <header className="flex items-center justify-between gap-4 py-2">
          <button
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close now playing"
          >
            <ChevronDown size={28} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.24em] text-white/70">
              Playing from
            </p>
            <p className="truncate text-sm font-semibold text-white">{currentSong.album || "Your music"}</p>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowMenu((s) => !s)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="More options"
            >
              <MoreHorizontal size={24} />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 top-full z-20 mt-2 min-w-[220px] overflow-hidden rounded-2xl border border-white/10 bg-[#242424] py-2 shadow-2xl"
                onMouseLeave={() => setShowMenu(false)}
              >
                <p className="px-4 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">Add to playlist</p>
                {user && playlists.length > 0 ? (
                  playlists.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() => {
                        addSongToPlaylist(pl.id, currentSong);
                        setShowMenu(false);
                        showToast(`Added to "${pl.name}"`);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-white/90 transition-colors hover:bg-white/10"
                    >
                      <Plus size={16} className="text-white/60" />
                      <span className="truncate">{pl.name}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-2 text-sm text-white/45">No playlists yet</p>
                )}
              </div>
            )}
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-6 py-2 md:gap-8 lg:flex-row lg:items-center lg:gap-12 xl:gap-16">
          <div className="mx-auto flex w-full max-w-[420px] items-center justify-center md:max-w-[480px] lg:mx-0 lg:max-w-none lg:flex-1">
            <div className="relative aspect-square w-full max-w-[min(78vw,46vh)] sm:max-w-[min(70vw,48vh)] lg:max-w-[min(100%,62vh)]">
              <div className="absolute -inset-4 rounded-[2rem] bg-brand/10 blur-2xl" />
              <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#282828] shadow-2xl shadow-black/60 ring-1 ring-white/10">
                <Image src={cover} alt={currentSong.title} fill priority className="object-cover" sizes="(max-width: 1024px) 80vw, 45vw" />
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[560px] flex-col justify-center lg:mx-0 lg:max-w-[560px] lg:flex-1">
            <div className="mb-6 flex items-start justify-between gap-4 md:mb-8">
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">{currentSong.title}</h2>
                <p className="mt-1.5 truncate text-base text-white/65 sm:text-lg">{currentSong.artist}</p>
              </div>
              <button
                onClick={() => {
                  toggleLike(currentSong);
                  showToast(liked ? "Removed from Liked Songs" : "Added to Liked Songs");
                }}
                className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
                aria-label={liked ? "Remove from liked songs" : "Save to liked songs"}
                title={liked ? "Remove from Liked Songs" : "Save to Liked Songs"}
              >
                <Heart size={30} className={liked ? "fill-brand text-brand" : "text-white/75 hover:text-white"} />
              </button>
            </div>

            <div className="mb-5 md:mb-7">
              <div
                className="group relative flex h-5 w-full cursor-pointer items-center"
                onClick={(e) => seek(e.clientX, e.currentTarget.getBoundingClientRect())}
                role="slider"
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={Math.floor(duration || 0)}
                aria-valuenow={Math.floor(currentTime)}
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-white transition-[width] duration-150 ease-linear group-hover:bg-brand" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] font-medium tabular-nums tracking-wide text-white/55">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration || currentSong.duration || 0)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <button
                onClick={toggleShuffle}
                className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10 ${shuffle ? "text-brand" : "text-white/65 hover:text-white"}`}
                aria-label="Shuffle"
                aria-pressed={shuffle}
                title="Shuffle"
              >
                <Shuffle size={22} />
                {shuffle && <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-brand" />}
              </button>

              <button
                onClick={playPrevious}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform hover:scale-105 hover:text-white active:scale-95"
                aria-label="Previous"
              >
                <SkipBack size={30} fill="currentColor" />
              </button>

              <button
                onClick={togglePlayPause}
                className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-black shadow-xl shadow-black/30 transition-transform hover:scale-105 active:scale-95 sm:h-[72px] sm:w-[72px]"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="ml-1" />}
              </button>

              <button
                onClick={playNext}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform hover:scale-105 hover:text-white active:scale-95"
                aria-label="Next"
              >
                <SkipForward size={30} fill="currentColor" />
              </button>

              <button
                onClick={cycleRepeat}
                className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10 ${repeatMode !== "off" ? "text-brand" : "text-white/65 hover:text-white"}`}
                aria-label="Repeat"
                title={repeatMode === "one" ? "Repeat one" : repeatMode === "all" ? "Repeat all" : "Repeat off"}
              >
                {repeatMode === "one" ? <Repeat1 size={22} /> : <Repeat size={22} />}
                {repeatMode !== "off" && <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-brand" />}
              </button>
            </div>

            <div className="mt-8 hidden items-center gap-3 md:flex">
              <button onClick={toggleMute} className="text-white/70 transition-colors hover:text-white" aria-label={isMuted ? "Unmute" : "Mute"}>
                {isMuted || volume === 0 ? <VolumeX size={20} /> : volume < 0.5 ? <Volume1 size={20} /> : <Volume2 size={20} />}
              </button>
              <div
                className="group relative flex h-5 w-full max-w-[180px] cursor-pointer items-center"
                onClick={(e) => setVolumeFromPointer(e.clientX, e.currentTarget.getBoundingClientRect())}
                role="slider"
                aria-label="Volume"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round((isMuted ? 0 : volume) * 100)}
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-white transition-[width] duration-100 group-hover:bg-brand" style={{ width: `${isMuted ? 0 : volume * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="hidden pb-1 text-center text-[11px] text-white/35 lg:block">
          Tip: press <span className="font-semibold text-white/50">Esc</span> to close
        </p>
      </div>
    </div>
  );
}
