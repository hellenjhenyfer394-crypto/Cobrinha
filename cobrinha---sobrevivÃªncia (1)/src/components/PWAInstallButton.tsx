import {Download, Share, Smartphone, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/14 bg-white/8 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98]"
      >
        {isIOS ? (
          <Share className="h-4 w-4 shrink-0 text-[#52e37d]" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4 shrink-0 text-[#52e37d]" aria-hidden="true" />
        )}
        Instalar no celular
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-menu-reveal w-full max-w-xs rounded-2xl border border-white/14 bg-[#0d2015] p-5 text-left text-[#f2f7f3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#52e37d]">
                <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" />
                Instalar no celular
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar instruções"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white/80 transition hover:bg-white/14 active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-emerald-50/90">
                <li>1. Abra o link do jogo no <strong>Safari</strong>.</li>
                <li>2. Toque em <strong>Compartilhar</strong> na barra inferior.</li>
                <li>3. Toque em <strong>Adicionar à Tela de Início</strong>.</li>
              </ol>
            ) : (
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-emerald-50/90">
                <div>
                  <p className="font-semibold text-emerald-200">No Android (Chrome):</p>
                  <p className="mt-0.5 text-emerald-50/85">
                    Toque nos <strong>três pontinhos (⋮)</strong> e escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-emerald-200">No iPhone (Safari):</p>
                  <p className="mt-0.5 text-emerald-50/85">
                    Toque em <strong>Compartilhar</strong> e depois em <strong>Adicionar à Tela de Início</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-[#23914b] text-sm font-semibold text-white transition hover:bg-[#27a354] active:scale-[0.98]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
