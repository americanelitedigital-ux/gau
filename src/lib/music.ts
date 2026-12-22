// Background music for the illustration gallery: one player for the whole site, so it keeps playing from page to page.
//  - Nothing is downloaded or played until the visitor turns it on (browsers block it before that anyway).
//  - The choice is remembered for this browsing session only (sessionStorage). After a full page load it resumes at the
//    visitor's first click, tap or key press, which is the earliest moment browsers allow.
//  - It fades in and out, pauses while the tab is hidden, and moves through the three pieces before repeating.
// Recordings and their licence (CC0, public domain): docs/MUSIC-SOURCES.md.

export type Track = { src: string; title: string; by: string; gain: number };

// "gain" evens out the three recordings, so none is louder than the others
export const TRACKS: Track[] = [
  { src: "/audio/chopin-nocturne-op9-no2.mp3", title: "Nocturne in E-flat, Op. 9 No. 2", by: "Chopin", gain: 0.55 },
  { src: "/audio/bach-goldberg-aria.mp3", title: "Aria from the Goldberg Variations", by: "J. S. Bach", gain: 1.1 },
  { src: "/audio/chopin-nocturne-op27-no2.mp3", title: "Nocturne in D-flat, Op. 27 No. 2", by: "Chopin", gain: 0.43 },
];

const KEY = "gau-music";
const FADE = 1.6; // seconds

/** on: the visitor wants music · playing: sound is coming out now · failed: the file could not be played */
export type MusicState = { on: boolean; playing: boolean; failed: boolean; track: number };
const OFF: MusicState = { on: false, playing: false, failed: false, track: 0 };

let state: MusicState = OFF;
const listeners = new Set<() => void>();
function set(next: Partial<MusicState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let audio: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let gain: GainNode | null = null;
let pauseTimer = 0;

function remember(on: boolean) {
  try {
    sessionStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage blocked: the choice simply lasts until the page is reloaded
  }
}

function build() {
  if (audio) return;
  audio = new Audio();
  audio.preload = "auto";
  audio.src = TRACKS[state.track].src;
  audio.addEventListener("playing", () => set({ playing: true, failed: false }));
  audio.addEventListener("pause", () => set({ playing: false }));
  audio.addEventListener("error", () => set({ on: false, playing: false, failed: true }));
  audio.addEventListener("ended", () => {
    const track = (state.track + 1) % TRACKS.length;
    set({ track });
    if (!audio) return;
    audio.src = TRACKS[track].src;
    if (state.on) void start();
  });
  document.addEventListener("visibilitychange", () => {
    if (!state.on || !audio) return;
    if (document.hidden) audio.pause();
    else void start();
  });
  try {
    // Web Audio gives a smooth fade on iPhones too, where the volume of an audio element cannot be changed
    context = new AudioContext();
    gain = context.createGain();
    gain.gain.value = 0;
    context.createMediaElementSource(audio).connect(gain).connect(context.destination);
  } catch {
    context = null;
    gain = null;
  }
}

function fadeTo(value: number, seconds: number) {
  if (context && gain) {
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(value, now + seconds);
  } else if (audio) {
    audio.volume = Math.max(0, Math.min(1, value));
  }
}

async function start() {
  build();
  window.clearTimeout(pauseTimer);
  try {
    if (context?.state !== "running") void context?.resume();
    await audio!.play();
    if (state.on) fadeTo(TRACKS[state.track].gain, FADE);
  } catch (e) {
    // NotAllowedError: the browser still wants a click first, so wait for the next one. Anything else is a real failure.
    if ((e as DOMException)?.name === "NotAllowedError") resumeAtFirstTouch();
    else if ((e as DOMException)?.name !== "AbortError") set({ on: false, playing: false, failed: true });
  }
}

export function toggleMusic() {
  if (state.on) {
    set({ on: false });
    remember(false);
    fadeTo(0, 0.35);
    pauseTimer = window.setTimeout(() => audio?.pause(), 380);
  } else {
    set({ on: true, failed: false });
    remember(true);
    void start();
  }
}

let waiting = false;
function resumeAtFirstTouch() {
  if (waiting) return;
  waiting = true;
  const go = (e: Event) => {
    window.removeEventListener("pointerup", go, true);
    window.removeEventListener("keydown", go, true);
    waiting = false;
    // A press on a music button is handled by the button itself
    if (!(e.target as Element | null)?.closest?.("[data-music-toggle]") && state.on && !state.playing) void start();
  };
  window.addEventListener("pointerup", go, true);
  window.addEventListener("keydown", go, true);
}

/** Called once per page load: picks up a choice made earlier in this session */
export function restoreMusic() {
  try {
    if (sessionStorage.getItem(KEY) !== "on" || state.on) return;
  } catch {
    return;
  }
  set({ on: true });
  resumeAtFirstTouch();
}

export const subscribeMusic = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const getMusic = () => state;
export const getServerMusic = () => OFF;
