import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { loadLanguage } from './i18n';
import { applyPrefs, usePrefs } from './lib/prefs';
import './styles/index.css';

applyPrefs(usePrefs.getState());
usePrefs.subscribe((p, prev) => {
  applyPrefs(p);
  if (p.lang !== prev.lang) void loadLanguage(p.lang);
});
history.scrollRestoration = 'manual';

void loadLanguage(usePrefs.getState().lang)
  .catch(() => undefined)
  .then(() =>
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <ErrorBoundary>
          <BrowserRouter
            basename={import.meta.env.BASE_URL.replace(/\/$/, '')}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <App />
          </BrowserRouter>
        </ErrorBoundary>
      </StrictMode>,
    ),
  );

if (import.meta.env.PROD && 'serviceWorker' in navigator)
  addEventListener('load', () =>
    setTimeout(
      () => void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })),
      4000,
    ),
  );
