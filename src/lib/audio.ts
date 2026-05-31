let audioEl: HTMLAudioElement | null = null;

export function mountAudio(el: HTMLAudioElement | null) {
  audioEl = el;
}

export function getAudio(): HTMLAudioElement | null {
  return audioEl;
}

export function loadAndPlay(url: string): Promise<void> | undefined {
  if (!audioEl) return undefined;
  audioEl.src = url;
  audioEl.load();
  return audioEl.play();
}

export function toggleAudio(playing: boolean): Promise<void> | undefined {
  if (!audioEl) return undefined;
  if (playing) {
    return audioEl.play();
  } else {
    audioEl.pause();
    return undefined;
  }
}
