/** 应用根组件：Provider、路由、全局壳层与懒加载浮层的装配 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter as Router, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Navigation from '@/shared/components/layout/Navigation';
import Footer from '@/shared/components/layout/Footer';
import ScrollToTopButton from '@/shared/components/effects/ScrollToTopButton';
import ScrollRestoration from '@/shared/components/effects/ScrollRestoration';
import { ErrorBoundary } from '@/shared/components/ui/ErrorBoundary';
import { ThemeToggle } from '@/shared/components/controls/ThemeToggle';
import { AppProviders } from './AppProviders';
import { AppRoutes } from './routes';
import { SearchProvider, SearchButton } from '@/features/search';
import { uiText } from '@/data/uiText';

const AiAssistant = lazy(() => import('@/features/assistant/AiAssistant'));
const MouseParticles = lazy(() => import('@/shared/components/effects/MouseParticles'));

// 只在首次打开时加载助手、知识库与动画库，之后保留对话状态。
function AssistantEntry() {
  const [requested, setRequested] = useState(false);
  const trigger = (
    <button type="button" className="assistant-launcher flex h-11 w-11 items-center justify-center rounded-full"
      aria-expanded={false} aria-busy={requested} aria-label={uiText.assistant.open} title={uiText.assistant.open}
      onClick={() => setRequested(true)}>
      <Sparkles size={20} aria-hidden="true" />
    </button>
  );
  if (!requested) return trigger;
  return <ErrorBoundary fallback={null}>
    <Suspense fallback={trigger}><AiAssistant /></Suspense>
  </ErrorBoundary>;
}

function useIdleMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const start = () => setReady(true);
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 2000 });
      return () => cancelIdleCallback(id);
    }
    const timer = setTimeout(start, 1500);
    return () => clearTimeout(timer);
  }, []);
  return ready;
}

function CityEffects() {
  const { pathname } = useLocation();
  const ready = useIdleMount();
  return ready && pathname === '/' && matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches
    ? <MouseParticles /> : null;
}

export default function App() {
  return (
    <AppProviders>
      <Router>
        <SearchProvider>
          <div className="min-h-screen flex flex-col">
            <a className="skip-link" href="#main-content" onClick={(event) => {
              event.preventDefault();
              document.getElementById('main-content')?.focus();
            }}>{uiText.nav.skip}</a>
            <Navigation>
              <div className="assistant-slot"><AssistantEntry /></div>
              <ThemeToggle />
              <SearchButton />
            </Navigation>
            <main id="main-content" tabIndex={-1} className="flex-1">
              <ErrorBoundary><AppRoutes /></ErrorBoundary>
            </main>
            <Footer />
          </div>
          <ScrollRestoration />
          <ScrollToTopButton />
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}><CityEffects /></Suspense>
          </ErrorBoundary>
        </SearchProvider>
      </Router>
    </AppProviders>
  );
}
