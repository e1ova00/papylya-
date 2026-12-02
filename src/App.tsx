import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from '@/store/app';
import { useThemeSync } from '@/shared/lib/theme';
import { Skeleton, ToastHost } from '@/shared/ui';
import { TabBar } from '@/shared/ui/TabBar';
import { GiftScreen } from '@/features/onboarding/GiftScreen';

const HomeScreen = lazy(() => import('@/features/home/HomeScreen').then((m) => ({ default: m.HomeScreen })));
const Onboarding = lazy(() => import('@/features/onboarding/Onboarding').then((m) => ({ default: m.Onboarding })));
const MoviesScreen = lazy(() => import('@/features/movies/MoviesScreen'));
const MovieResults = lazy(() => import('@/features/movies/MovieResults'));
const MovieDetail = lazy(() => import('@/features/movies/MovieDetail'));
const MovieList = lazy(() => import('@/features/movies/MovieList'));
const Together = lazy(() => import('@/features/movies/Together'));
const JokesScreen = lazy(() => import('@/features/jokes/JokesScreen'));
const GamesHub = lazy(() => import('@/features/games/GamesHub'));
const AliasGame = lazy(() => import('@/features/games/alias/AliasGame'));
const CrocodileGame = lazy(() => import('@/features/games/crocodile/CrocodileGame'));
const HatGame = lazy(() => import('@/features/games/hat/HatGame'));
const EmojiGame = lazy(() => import('@/features/games/emoji/EmojiGame'));
const Champion = lazy(() => import('@/features/games/champion/Champion'));
const MoreScreen = lazy(() => import('@/features/settings/MoreScreen'));
const ToastsScreen = lazy(() => import('@/features/toasts/ToastsScreen'));
const WheelScreen = lazy(() => import('@/features/wheel/WheelScreen'));
const SettingsScreen = lazy(() => import('@/features/settings/SettingsScreen'));
const ProfilesScreen = lazy(() => import('@/features/settings/ProfilesScreen'));
const InstallScreen = lazy(() => import('@/features/settings/InstallScreen'));
const AboutScreen = lazy(() => import('@/features/settings/AboutScreen'));

const NO_TABBAR = [/^\/games\/(alias|crocodile|hat|emoji)/, /^\/movies\/(together|m\/)/];

function Loading() {
  return (
    <div className="screen">
      <Skeleton h={40} w="60%" />
      <Skeleton h={20} w="80%" style={{ marginTop: 16 }} />
      <Skeleton h={180} r={24} style={{ marginTop: 32 }} />
      <Skeleton h={180} r={24} style={{ marginTop: 12 }} />
    </div>
  );
}

function AppRoutes() {
  const loc = useLocation();
  const hideTabbar = NO_TABBAR.some((r) => r.test(loc.pathname));
  return (
    <>
      <Suspense fallback={<Loading />}>
          <Routes location={loc} key={loc.pathname}>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/movies" element={<MoviesScreen />} />
            <Route path="/movies/results" element={<MovieResults />} />
            <Route path="/movies/m/:id" element={<MovieDetail />} />
            <Route path="/movies/list/:kind" element={<MovieList />} />
            <Route path="/movies/together" element={<Together />} />
            <Route path="/jokes" element={<JokesScreen />} />
            <Route path="/games" element={<GamesHub />} />
            <Route path="/games/alias" element={<AliasGame />} />
            <Route path="/games/crocodile" element={<CrocodileGame />} />
            <Route path="/games/hat" element={<HatGame />} />
            <Route path="/games/emoji" element={<EmojiGame />} />
            <Route path="/games/champion" element={<Champion />} />
            <Route path="/more" element={<MoreScreen />} />
            <Route path="/toasts" element={<ToastsScreen />} />
            <Route path="/wheel" element={<WheelScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            <Route path="/settings/profiles" element={<ProfilesScreen />} />
            <Route path="/install" element={<InstallScreen />} />
            <Route path="/about" element={<AboutScreen />} />
            <Route path="*" element={<HomeScreen />} />
          </Routes>
      </Suspense>
      {!hideTabbar && <TabBar />}
    </>
  );
}

export function App() {
  useThemeSync();
  const giftOpened = useApp((s) => s.giftOpened);
  const onboardingDone = useApp((s) => s.onboardingDone);
  const hasProfile = useApp((s) => s.profiles.some((p) => p.id === s.currentProfileId));

  return (
    <div className="app-shell">
      <div className="app-column">
        <HashRouter>
          {!giftOpened ? (
            <GiftScreen />
          ) : !onboardingDone || !hasProfile ? (
            <Suspense fallback={<Loading />}>
              <Onboarding />
            </Suspense>
          ) : (
            <AppRoutes />
          )}
        </HashRouter>
      </div>
      <ToastHost />
    </div>
  );
}
