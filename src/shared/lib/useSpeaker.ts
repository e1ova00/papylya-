import { useEffect, useState } from 'react';
import { useApp } from '@/store/app';
import { speak, speechSupported, stopSpeaking, type VoiceId } from './speech';
import { showToast } from '@/shared/ui';

/** Состояние озвучки для кнопки «Озвучить». */
export function useSpeaker() {
  const voice = useApp((s) => s.settings.voice);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  useEffect(() => () => stopSpeaking(), []);
  const toggle = (id: string, text: string, v: VoiceId = voice) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!speechSupported()) {
      showToast('Браузер не умеет озвучивать текст');
      return;
    }
    setSpeakingId(id);
    void speak(text, v, () => setSpeakingId((cur) => (cur === id ? null : cur)));
  };
  return { speakingId, toggle, voice };
}
