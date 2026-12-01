import { ChevronRight, Music, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/store/app';
import { Button, Chip, Label, Pressable, Screen, SectionHeader, Segmented, Toggle } from '@/shared/ui';
import { VOICES, speak } from '@/shared/lib/speech';
import { playSong } from '@/shared/lib/song';
import { celebrate } from '@/shared/lib/confetti';
import type { ThemeMode } from '@/store/types';

export default function SettingsScreen() {
  const nav = useNavigate();
  const settings = useApp((s) => s.settings);
  const set = useApp((s) => s.setSettings);
  return (
    <Screen back="/more" title="Настройки" glow="games">
      <section className="section section--first">
        <SectionHeader title="Тема" />
        <Segmented<ThemeMode>
          id="theme"
          value={settings.theme}
          onChange={(theme) => set({ theme })}
          options={[
            { value: 'system', label: 'Как в системе' },
            { value: 'light', label: 'Светлая' },
            { value: 'dark', label: 'Тёмная' },
          ]}
        />
      </section>
      <section className="section">
        <SectionHeader title="Звук и вибрация" />
        <div className="card">
          <label className="setting-row">
            <span className="stack-tight">
              <span className="t-body">Звуки</span>
              <span className="t-small c-3">Щелчки, таймер, фанфары</span>
            </span>
            <Toggle checked={settings.sound} onChange={(sound) => set({ sound })} label="Звуки" />
          </label>
          <label className="setting-row">
            <span className="stack-tight">
              <span className="t-body">Вибрация</span>
              <span className="t-small c-3">Работает на Android</span>
            </span>
            <Toggle checked={settings.vibration} onChange={(vibration) => set({ vibration })} label="Вибрация" />
          </label>
        </div>
      </section>
      <section className="section">
        <SectionHeader title="Голос озвучки" subtitle="Для анекдотов и тостов" />
        <div className="row row--wrap">
          {VOICES.map((v) => (
            <Chip key={v.id} active={settings.voice === v.id} color="var(--glow-jokes)" onClick={() => set({ voice: v.id })}>
              {v.emoji} {v.name}
            </Chip>
          ))}
        </div>
        <Button variant="secondary" className="mt-3" icon={<Volume2 size={18} />} onClick={() => speak('Привет, Папуля! С днём рождения!', settings.voice)}>
          Проверить голос
        </Button>
      </section>
      <section className="section">
        <SectionHeader title="Контент" />
        <div className="card">
          <label className="setting-row">
            <span className="stack-tight">
              <span className="t-body">Скрыть 18+</span>
              <span className="t-small c-3">Мат и «Застолье» в Элиасе, взрослые анекдоты и фильмы 18+. В режиме «С семьёй» скрыто всегда</span>
            </span>
            <Toggle checked={settings.hideAdult} onChange={(hideAdult) => set({ hideAdult })} label="Скрыть 18+" />
          </label>
        </div>
      </section>
      <section className="section">
        <div className="card list-card">
          <Pressable className="list-row" onClick={() => nav('/settings/profiles')}>
            <span className="stack-tight">
              <span className="t-body">Профили</span>
              <span className="t-small c-3">Добавить, переименовать, удалить</span>
            </span>
            <ChevronRight size={20} className="c-3" />
          </Pressable>
          <Pressable className="list-row" onClick={() => nav('/install')}>
            <span className="t-body flex-1">Как установить на телефон</span>
            <ChevronRight size={20} className="c-3" />
          </Pressable>
          <Pressable className="list-row" onClick={() => nav('/about')}>
            <span className="t-body flex-1">О приложении</span>
            <ChevronRight size={20} className="c-3" />
          </Pressable>
        </div>
      </section>
      <section className="section">
        <Button
          size="lg"
          block
          variant="outline"
          color="var(--glow-party-2)"
          icon={<Music size={20} />}
          onClick={() => {
            playSong();
            celebrate(4000);
          }}
        >
          Спеть ещё раз
        </Button>
        <Label className="mt-3 center w-full">Песня и конфетти — сюрприз с первого запуска</Label>
      </section>
    </Screen>
  );
}
