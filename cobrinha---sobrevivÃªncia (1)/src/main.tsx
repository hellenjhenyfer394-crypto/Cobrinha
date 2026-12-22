import {Component, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (import.meta.env.PROD) {
  try {
    registerSW({immediate: true});
  } catch {
    // Ignore SW registration failures in restricted webviews
  }
} else if ('serviceWorker' in navigator) {
  // Unregister any stale dev Service Worker so live preview always loads fresh modules
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => {
      regs.forEach((reg) => {
        void reg.unregister();
      });
    })
    .catch(() => {});
}

class AppErrorBoundary extends Component<{children: ReactNode}, {hasError: boolean}> {
  state = {hasError: false};

  static getDerivedStateFromError(): {hasError: boolean} {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[100dvh] w-full flex-col items-center justify-center bg-[#0b1d12] px-6 text-center text-white">
          <h1 className="font-display text-2xl font-bold text-[#58e07f]">Cobrinha - Sobrevivência</h1>
          <p className="mt-2 text-sm text-emerald-100/80">Ocorreu um erro ao carregar o jogo.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 flex h-12 items-center justify-center rounded-xl bg-[#23914b] px-6 text-sm font-semibold text-white active:scale-95"
          >
            Recarregar jogo
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
