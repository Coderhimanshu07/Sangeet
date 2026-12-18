"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Play, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { fetchSongsByQuery } from "@/lib/api";
import { Song, usePlayer } from "@/context/PlayerContext";

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function SearchBar({ className = "" }: { className?: string }) {
  const router = useRouter();
  const { playSong } = usePlayer();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  useEffect(() => {
    const q = query.trim();

    if (q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    const currentRequest = ++requestId.current;
    const controller = new AbortController();
    setLoading(true);

    const timer = window.setTimeout(async () => {
      const results = await fetchSongsByQuery(q, 6, controller.signal);
      if (currentRequest !== requestId.current) return;
      setSuggestions(results);
      setLoading(false);
      setActiveIndex(-1);
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, []);

  const goToSearch = (value = query) => {
    const q = value.trim();
    if (!q) return;
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const playSuggestion = (song: Song) => {
    playSong(song, suggestions.length > 0 ? suggestions : [song]);
    setQuery(song.title);
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const itemCount = suggestions.length + (query.trim().length >= 2 ? 1 : 0); // +1 for "see all"

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (itemCount === 0) return;
      setActiveIndex((i) => (i + 1) % itemCount);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open || itemCount === 0) return;
      setActiveIndex((i) => (i <= 0 ? itemCount - 1 : i - 1));
      return;
    }

    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
      return;
    }

    if (e.key === "Enter") {
      if (open && activeIndex >= 0 && activeIndex < suggestions.length) {
        e.preventDefault();
        playSuggestion(suggestions[activeIndex]);
        return;
      }
      if (open && activeIndex === suggestions.length) {
        e.preventDefault();
        goToSearch();
      }
      // otherwise let the form submit naturally to search page
    }
  };

  const showDropdown = open && query.trim().length >= 2;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch();
        }}
        className="relative w-full"
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-subdued" size={18} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="What do you want to play?"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-full bg-bg-elevated py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-text-subdued/80 outline-none transition-all hover:bg-bg-highlight focus:ring-2 focus:ring-brand"
          aria-label="Search songs"
          aria-expanded={showDropdown}
          aria-haspopup="listbox"
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {loading ? (
            <Loader2 size={16} className="animate-spin text-text-subdued" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSuggestions([]);
                setOpen(false);
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
              className="rounded-full p-0.5 text-text-subdued transition-colors hover:text-white"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          ) : null}
        </div>
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-[70] overflow-hidden rounded-2xl border border-white/10 bg-[#1f1f1f]/98 shadow-2xl shadow-black/50 backdrop-blur-xl">
          {loading && suggestions.length === 0 ? (
            <div className="flex items-center gap-3 px-4 py-4 text-sm text-text-subdued">
              <Loader2 size={16} className="animate-spin text-brand" />
              Searching for “{query.trim()}”…
            </div>
          ) : suggestions.length > 0 ? (
            <ul className="py-2" role="listbox">
              {suggestions.map((song, index) => (
                <li key={`${song.id}-${index}`} role="option" aria-selected={activeIndex === index}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => playSuggestion(song)}
                    className={`group flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                      activeIndex === index ? "bg-white/10" : "hover:bg-white/5"
                    }`}
                  >
                    <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-md bg-bg-highlight">
                      <Image src={song.coverUrl} alt={song.title} fill className="object-cover" sizes="44px" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
                        <Play size={16} fill="currentColor" className="text-white ml-0.5" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{song.title}</p>
                      <p className="truncate text-xs text-text-subdued">{song.artist}</p>
                    </div>

                    <span className="hidden shrink-0 text-[11px] tabular-nums text-text-subdued/70 sm:block">
                      {formatDuration(song.duration)}
                    </span>
                  </button>
                </li>
              ))}

              <li role="option" aria-selected={activeIndex === suggestions.length}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(suggestions.length)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => goToSearch()}
                  className={`flex w-full items-center gap-3 border-t border-white/5 px-4 py-3 text-left text-sm transition-colors ${
                    activeIndex === suggestions.length ? "bg-white/10 text-white" : "text-text-subdued hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Search size={15} className="shrink-0" />
                  <span className="truncate">
                    See all results for “<span className="text-white">{query.trim()}</span>”
                  </span>
                </button>
              </li>
            </ul>
          ) : (
            <div className="px-4 py-4 text-sm text-text-subdued">
              No suggestions for “{query.trim()}”.
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => goToSearch()}
                className="ml-2 font-medium text-brand hover:underline"
              >
                Search anyway
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
