import { CheckCircle2, Download, MoreVertical, PlusSquare, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Card, Label, Screen, Segmented } from '@/shared/ui';
import { detectPlatform, isStandalone, type Platform } from '@/shared/lib/platform';

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

let deferred: BIPEvent | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
  });
}

const STEPS: Record<'ios' | 'android', Array<{ icon: JSX.Element; title: string; text: string }>> = {
  ios: [
    { icon: <span className="install-num">1</span>, title: 'Откройте в Safari', text: 'Установить можно только из Safari — не из Telegram и не из Chrome.' },
    { icon: <Share size={22} />, title: 'Нажмите «Поделиться»', text: 'Квадратик со стрелкой вверх — внизу экрана (на iPad — сверху).' },
    { icon: <PlusSquare size={22} />, title: '«На экран Домой»', text: 'Пролистайте список вниз и выберите «На экран „Домой“».' },
    { icon: <CheckCircle2 size={22} />, title: 'Нажмите «Добавить»', text: 'На главном экране появится иконка с подарком. Открывается как обычное приложение, работает без интернета.' },
  ],
  android: [
    { icon: <span className="install-num">1</span>, title: 'Откройте в Chrome', text: 'Подойдёт Chrome, Яндекс Браузер или Samsung Internet.' },
    { icon: <MoreVertical size={22} />, title: 'Меню ⋮', text: 'Три точки в правом верхнем углу.' },
    { icon: <Download size={22} />, title: '«Установить приложение»', text: 'Или «Добавить на главный экран». Иногда браузер сам предлагает установку внизу экрана.' },
    { icon: <CheckCircle2 size={22} />, title: 'Готово', text: 'Иконка с подарком появится среди приложений. Работает без интернета.' },
  ],
};

export default function InstallScreen() {
  const detected = detectPlatform();
  const [platform, setPlatform] = useState<Platform>(detected === 'desktop' ? 'ios' : detected);
  const [canPrompt, setCanPrompt] = useState(!!deferred);
  const installed = isStandalone();

  useEffect(() => {
    const t = setInterval(() => setCanPrompt(!!deferred), 1000);
    return () => clearInterval(t);
  }, []);

  const steps = STEPS[platform === 'android' ? 'android' : 'ios'];
  return (
    <Screen back title="Установка на телефон" subtitle="Иконка на главном экране, полный экран и работа без интернета" glow="wheel">
      {installed ? (
        <Card glow="wheel" large>
          <Label>Всё готово</Label>
          <p className="t-h2 mt-2">Приложение уже установлено 🎉</p>
        </Card>
      ) : (
        <>
          <Segmented
            id="platform"
            value={platform === 'android' ? 'android' : 'ios'}
            onChange={(v) => setPlatform(v as Platform)}
            options={[
              { value: 'ios', label: '📱 iPhone' },
              { value: 'android', label: '🤖 Android' },
            ]}
          />
          {detected !== 'desktop' && <p className="t-small c-3 mt-2">Похоже, у вас {detected === 'ios' ? 'iPhone' : 'Android'} — инструкция уже выбрана</p>}
          {platform === 'android' && canPrompt && (
            <Button
              size="lg"
              block
              className="mt-4"
              icon={<Download size={20} />}
              onClick={async () => {
                await deferred?.prompt();
                deferred = null;
                setCanPrompt(false);
              }}
            >
              Установить в один тап
            </Button>
          )}
          <div className="install-steps section">
            {steps.map((s, i) => (
              <div key={i} className="install-step card">
                <span className="install-step__icon">{s.icon}</span>
                <span className="stack-tight">
                  <span className="t-h2">{s.title}</span>
                  <span className="t-small c-2">{s.text}</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </Screen>
  );
}
