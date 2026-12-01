// Озвучка смешными голосами через Web Speech API (без ключей и сети).
import { sfx } from './sound';

export type VoiceId = 'beaver' | 'squirrel' | 'grandpa';

export interface FunnyVoice {
  id: VoiceId;
  name: string;
  emoji: string;
  pitch: number;
  rate: number;
  intro: () => void;
  outro: () => void;
}

export const VOICES: FunnyVoice[] = [
  { id: 'beaver', name: 'Бобёр', emoji: '🦫', pitch: 1.7, rate: 1.15, intro: sfx.beaver, outro: sfx.beaver },
  { id: 'squirrel', name: 'Белочка', emoji: '🐿️', pitch: 2, rate: 1.4, intro: sfx.squeak, outro: sfx.squeak },
  { id: 'grandpa', name: 'Басовитый дед', emoji: '👴', pitch: 0.1, rate: 0.8, intro: sfx.grandpa, outro: sfx.rimshot },
];

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return resolve([]);
      const v = synth.getVoices();
      if (v.length) {
        cachedVoices = v;
        return resolve(v);
      }
      // iOS Safari и Chrome подгружают голоса асинхронно
      const done = () => {
        cachedVoices = synth.getVoices();
        resolve(cachedVoices);
      };
      synth.addEventListener?.('voiceschanged', done, { once: true });
      setTimeout(done, 1200);
    } catch {
      resolve([]);
    }
  });
}

if (typeof window !== 'undefined') void loadVoices();

function pickRussian(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const ru = voices.filter((v) => v.lang?.toLowerCase().startsWith('ru'));
  return ru.find((v) => /milena|милена|google/i.test(v.name)) ?? ru[0];
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

let speaking = false;

export function isSpeaking(): boolean {
  return speaking;
}

export function stopSpeaking(): void {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
  speaking = false;
}

/** Озвучить текст. Вызывать только из обработчика тапа (требование iOS). */
export async function speak(text: string, voiceId: VoiceId, onEnd?: () => void): Promise<boolean> {
  if (!speechSupported()) return false;
  const voice = VOICES.find((v) => v.id === voiceId) ?? VOICES[0];
  stopSpeaking();
  const synth = window.speechSynthesis;
  // Создаём фразу синхронно в обработчике тапа — иначе iOS заблокирует озвучку
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ru-RU';
  u.pitch = voice.pitch;
  u.rate = voice.rate;
  const ru = pickRussian(cachedVoices.length ? cachedVoices : synth.getVoices());
  if (ru) u.voice = ru;
  u.onend = () => {
    speaking = false;
    voice.outro();
    onEnd?.();
  };
  u.onerror = () => {
    speaking = false;
    onEnd?.();
  };
  voice.intro();
  speaking = true;
  setTimeout(() => {
    try {
      synth.speak(u);
    } catch {
      speaking = false;
      onEnd?.();
    }
  }, 380);
  if (!cachedVoices.length) void loadVoices();
  return true;
}
