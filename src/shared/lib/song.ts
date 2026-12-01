// Праздничная песня: заранее сгенерированный mp3 (scripts/gen-song.py),
// запасной вариант — музыкальная шкатулка Web Audio + писклявый Web Speech.
import { audio, playMusicBox, unlockAudio } from './sound';

let el: HTMLAudioElement | null = null;
const listeners = new Set<(playing: boolean) => void>();
let playing = false;

function setPlaying(v: boolean) {
  playing = v;
  listeners.forEach((l) => l(v));
}

export function onSongState(fn: (playing: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isSongPlaying(): boolean {
  return playing;
}

function fallback(): void {
  const dur = playMusicBox();
  setPlaying(true);
  try {
    const u = new SpeechSynthesisUtterance('С днём рождения, Папуля! Ура!');
    u.lang = 'ru-RU';
    u.pitch = 2;
    u.rate = 1.2;
    setTimeout(() => window.speechSynthesis?.speak(u), Math.max(0, dur * 1000 - 2500));
  } catch {
    /* ignore */
  }
  setTimeout(() => setPlaying(false), dur * 1000 + 1500);
}

/** Вызывать из обработчика тапа. */
export function playSong(): void {
  unlockAudio();
  audio();
  stopSong();
  try {
    el = new Audio(`${import.meta.env.BASE_URL}audio/happy-birthday.mp3`);
    el.preload = 'auto';
    el.onended = () => setPlaying(false);
    el.onerror = () => {
      el = null;
      fallback();
    };
    const p = el.play();
    setPlaying(true);
    p?.catch(() => {
      el = null;
      fallback();
    });
  } catch {
    fallback();
  }
}

export function stopSong(): void {
  try {
    el?.pause();
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
  el = null;
  setPlaying(false);
}
