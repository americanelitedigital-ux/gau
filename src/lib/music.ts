// Background music for the illustration gallery: one player for the whole site, so it keeps playing from page to page.
//  - ON by default on the pages with the gallery (client's instruction of 24 Dec 2026). It tries to play at once; most
//    browsers refuse sound before the visitor's first click, tap or key press. Then nothing is downloaded, the button
//    says "Start music", and the music begins at that first touch.
//  - Turning it off is remembered on this device, so nobody has to do it twice. Visitors who ask for less data are not
//    sent music unless they turn it on.
//  - It fades in and out, pauses while the tab is hidden, and moves through the three pieces before repeating.
//  - In step with the gallery: it swells a little while the pictures are on screen, the light in the room follows its
//    loudness, and a picture changes on a note rather than between two (gallery-stage.tsx).
// Recordings and their licence (CC0, public domain): docs/MUSIC-SOURCES.md.

export type Track = { src: string; title: string; by: string; gain: number };

// "gain" evens out the three recordings, so none is louder than the others
export const TRACKS: Track[] = [
  { src: "/audio/chopin-nocturne-op9-no2.mp3", title: "Nocturne in E-flat, Op. 9 No. 2", by: "Chopin", gain: 0.55 },
  { src: "/audio/bach-goldberg-aria.mp3", title: "Aria from the Goldberg Variations", by: "J. S. Bach", gain: 1.1 },
  { src: "/audio/chopin-nocturne-op27-no2.mp3", title: "Nocturne in D-flat, Op. 27 No. 2", by: "Chopin", gain: 0.43 },
];

const KEY = "gau-music";
const AWAY = 0.55; // how loud it is while the gallery is not on screen, against 1 while it is

/** on: the music is meant to play · playing: sound is coming out now · blocked: the browser waits for a first touch ·
    failed: the file could not be played */
export type MusicState = { on: boolean; playing: boolean; blocked: boolean; failed: boolean; track: number };
const OFF: MusicState = { on: false, playing: false, blocked: false, failed: false, track: 0 };

let state: MusicState = OFF;
const listeners = new Set<() => void>();
function set(next: Partial<MusicState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let audio: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let gain: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let samples: Uint8Array<ArrayBuffer> | null = null;
let pauseTimer = 0;
let galleryShown = false;

// "off" stays on this device; "on" only lasts for this visit
function remember(on: boolean) {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
    if (on) sessionStorage.setItem(KEY, "on");
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the choice simply lasts until the page is reloaded
  }
}
function remembered(): "on" | "off" | null {
  try {
    if (localStorage.getItem(KEY) === "off") return "off";
    return sessionStorage.getItem(KEY) === "on" ? "on" : null;
  } catch {
    return null;
  }
}

function build() {
  if (audio) return;
  audio = new Audio();
  audio.preload = "none"; // no download while the browser refuses to play
  audio.src = TRACKS[state.track].src;
  audio.addEventListener("pause", () => set({ playing: false }));
  audio.addEventListener("error", () => set({ on: false, playing: false, blocked: false, failed: true }));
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
    else if (!state.blocked) void start();
  });
}

/** Web Audio gives a smooth fade on iPhones too, where the volume of an audio element cannot be changed */
function connect() {
  if (context || !audio) return;
  try {
    context = new AudioContext();
    gain = context.createGain();
    gain.gain.value = 0;
    analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    samples = new Uint8Array(analyser.fftSize);
    context.createMediaElementSource(audio).connect(analyser).connect(gain).connect(context.destination);
    audio.volume = 1;
  } catch {
    context = null;
    gain = null;
    analyser = null;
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
const level = () => TRACKS[state.track].gain * (galleryShown ? 1 : AWAY);

/** `touched`: called from a click, tap or key press, the only moment a phone lets a page open its sound */
async function start(touched = false) {
  build();
  window.clearTimeout(pauseTimer);
  if (touched) connect();
  else if (!context) audio!.volume = 0;
  try {
    if (context) void context.resume();
    await audio!.play();
    connect();
    if (context && context.state !== "running") {
      void context.resume();
      await new Promise((done) => window.setTimeout(done, 250));
      if ((context.state as string) !== "running") return refuse();
    }
    if (!state.on) return audio!.pause();
    set({ playing: true, blocked: false, failed: false });
    if (remembered() !== "off") remember(true);
    fadeTo(level(), touched ? 1.6 : 3);
  } catch (e) {
    // NotAllowedError: the browser wants a click first. AbortError: paused again before it began. Else a real failure.
    const name = (e as DOMException)?.name;
    if (name === "NotAllowedError") refuse();
    else if (name !== "AbortError") set({ on: false, playing: false, blocked: false, failed: true });
  }
}

/** The browser will not play yet: say so on the button, and begin at the visitor's next touch */
let waiting = false;
function refuse() {
  audio?.pause();
  set({ playing: false, blocked: true });
  if (waiting) return;
  waiting = true;
  const go = (e: Event) => {
    window.removeEventListener("pointerup", go, true);
    window.removeEventListener("keydown", go, true);
    waiting = false;
    if (!state.on || state.playing) return;
    // A press on a music button is handled by the button itself
    if ((e.target as Element | null)?.closest?.("[data-music-toggle]")) return;
    void start(true);
  };
  window.addEventListener("pointerup", go, true);
  window.addEventListener("keydown", go, true);
}

export function toggleMusic() {
  if (state.on && !state.blocked) {
    set({ on: false });
    remember(false);
    fadeTo(0, 0.35);
    pauseTimer = window.setTimeout(() => audio?.pause(), 380);
  } else {
    set({ on: true, blocked: false, failed: false });
    remember(true);
    void start(true);
  }
}

/** Called on every page: music is on by default where the gallery is; elsewhere it only carries on */
export function arriveWithMusic(galleryPage: boolean) {
  if (state.on || state.failed) return;
  const choice = remembered();
  if (choice === "off" || (!choice && !galleryPage)) return;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!choice && saveData) return;
  set({ on: true });
  build();
  if (!document.hidden) void start(); // opened in a background tab: it begins when the tab is looked at
}

/** The music swells a little while the pictures are on screen */
export function setGalleryShown(shown: boolean) {
  if (galleryShown === shown) return;
  galleryShown = shown;
  if (state.playing) fadeTo(level(), 2.5);
}

/** How loud the music is at this moment, about 0 to 1 */
export function musicLoudness(): number {
  if (!analyser || !samples || !state.playing) return 0;
  analyser.getByteTimeDomainData(samples);
  let sum = 0;
  for (const s of samples) sum += ((s - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(sum / samples.length) * TRACKS[state.track].gain * 16);
}

/** Calls `then` on the next note that is struck, or after `limit` ms; at once when no music plays. Returns a cancel. */
export function onNextNote(then: () => void, limit: number): () => void {
  if (!analyser || !state.playing) {
    then();
    return () => {};
  }
  const end = performance.now() + limit;
  let slow = musicLoudness();
  let frame = 0;
  const listen = () => {
    const now = musicLoudness();
    if (performance.now() >= end || now > slow * 1.3 + 0.03) return then();
    slow += (now - slow) * 0.15;
    frame = requestAnimationFrame(listen);
  };
  frame = requestAnimationFrame(listen);
  return () => cancelAnimationFrame(frame);
}

export const subscribeMusic = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const getMusic = () => state;
export const getServerMusic = () => OFF;
