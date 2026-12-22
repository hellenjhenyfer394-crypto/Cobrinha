import {useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  Check,
  CloudRain,
  Coins,
  Compass,
  Eye,
  Flame,
  Ghost,
  Home,
  Lock,
  Magnet,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldPlus,
  Skull,
  Snowflake,
  Sparkles,
  Store,
  Swords,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {PWAInstallButton} from './components/PWAInstallButton';
import {SkinPreview} from './components/SkinPreview';
import {CENARIOS, LOJA, SKINS} from './game/constants';
import {SnakeGameEngine} from './game/engine';
import type {BossType, GameState, SkinRarity, UISnapshot, UpgradeDef} from './game/types';

const RARITY_STYLE: Record<SkinRarity, {label: string; text: string; border: string}> = {
  comum: {label: 'Comum', text: 'text-emerald-200/75', border: 'border-white/12'},
  rara: {label: 'Rara', text: 'text-sky-300', border: 'border-sky-400/35'},
  epica: {label: 'Épica', text: 'text-fuchsia-300', border: 'border-fuchsia-400/40'},
  lendaria: {label: 'Lendária', text: 'text-amber-300', border: 'border-amber-400/50'},
};

const PATTERN_LABEL: Record<string, string> = {
  losango: 'Losango',
  listras: 'Listras',
  aneis: 'Anéis',
  escamas: 'Escamas',
  brilho: 'Brilho',
  plasma: 'Cósmica',
  gelo: 'Cristal',
  sakura: 'Pétalas',
  cyber: 'Circuito',
  arcoiris: 'Arco-Íris',
};

const BOSS_COLOR: Record<BossType, string> = {
  guardiao: 'text-lime-300',
  escorpiao: 'text-amber-300',
  glacial: 'text-cyan-200',
  magma: 'text-orange-400',
  espectro: 'text-violet-300',
  hidra: 'text-emerald-300',
  prisma: 'text-fuchsia-300',
  sol: 'text-yellow-300',
  leviata: 'text-cyan-300',
  kitsune: 'text-pink-300',
  virus: 'text-teal-300',
  grifo: 'text-yellow-200',
  automato: 'text-amber-400',
};

const BIOME_BOSS_META: Record<string, {boss: string; poder: string; desc: string}> = {
  Campo: {boss: 'Guardião', poder: 'Raízes', desc: 'Floresta iluminada com rio sereno e troncos'},
  Deserto: {boss: 'Escorpião', poder: 'Investida', desc: 'Dunas douradas, oásis e cactos ao redor'},
  Neve: {boss: 'Golem', poder: 'Nevasca', desc: 'Lago congelado e pinheiros cobertos de neve'},
  Lava: {boss: 'Titã', poder: 'Erupção', desc: 'Solo vulcânico escuro com rios de magma'},
  Noturno: {boss: 'Espectro', poder: 'Teleporte', desc: 'Clareira sob luar azulado e névoa mística'},
  Pântano: {boss: 'Hidra', poder: 'Pântano Ácido', desc: 'Águas turvas, esporos brilhantes e ciprestes'},
  Cristal: {boss: 'Prisma', poder: 'Prisão Cristalina', desc: 'Caverna ametista com pilares de cristal'},
  Ruínas: {boss: 'Totem Solar', poder: 'Obeliscos Solares', desc: 'Templo antigo de ouro e cipós ancestrais'},
  Abismo: {boss: 'Leviatã', poder: 'Maré Abissal', desc: 'Fossa oceânica profunda com corais bioluminescentes'},
  Sakura: {boss: 'Kitsune', poder: 'Ilusão Floral', desc: 'Jardim zen de cerejeiras com lagos de carpas'},
  Cyber: {boss: 'Vírus', poder: 'Curto-Circuito', desc: 'Grade neon holográfica com circuitos energizados'},
  Nuvens: {boss: 'Grifo', poder: 'Ventania Celeste', desc: 'Santuário nas alturas entre lagoas celestes'},
  Relógio: {boss: 'Autômato', poder: 'Engrenagem', desc: 'Oficina steampunk de bronze, vapor e óleo dourado'},
};

function renderUpgradeIcon(id: UpgradeDef['id']) {
  const cls = 'h-5 w-5';
  switch (id) {
    case 'casca':
      return <Shield className={`${cls} text-sky-300`} aria-hidden="true" />;
    case 'escudo_extra':
      return <ShieldPlus className={`${cls} text-indigo-300`} aria-hidden="true" />;
    case 'fria':
      return <Snowflake className={`${cls} text-cyan-200`} aria-hidden="true" />;
    case 'detector':
      return <Eye className={`${cls} text-emerald-300`} aria-hidden="true" />;
    case 'ima':
      return <Magnet className={`${cls} text-rose-300`} aria-hidden="true" />;
    case 'ima_moeda':
      return <Magnet className={`${cls} text-amber-300`} aria-hidden="true" />;
    case 'sortuda':
      return <Sparkles className={`${cls} text-yellow-200`} aria-hidden="true" />;
    case 'moeda_dupla':
      return <Coins className={`${cls} text-amber-300`} aria-hidden="true" />;
    case 'rastro_brilho':
      return <Sparkles className={`${cls} text-fuchsia-300`} aria-hidden="true" />;
  }
}

type SubScreen = Extract<GameState, 'skins' | 'loja' | 'missoes' | 'biomas'>;
type ShopFilter = 'todas' | 'sobrevivencia' | 'tesouros';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SnakeGameEngine | null>(null);
  const [snap, setSnap] = useState<UISnapshot | null>(null);
  const [shopFilter, setShopFilter] = useState<ShopFilter>('todas');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new SnakeGameEngine(canvas, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;
    const raf = requestAnimationFrame(() => engine.resize());
    return () => {
      cancelAnimationFrame(raf);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const engine = engineRef.current;
  const activeSkin = snap ? SKINS[snap.skin] : SKINS[0];
  const scenarioRecord = snap ? snap.recordesCenario[snap.cenarioAtual] || 0 : 0;
  const unlockedUpgradesCount = snap ? LOJA.filter((u) => !!snap.upgrades[u.id]).length : 0;
  const completedMissionsCount = snap ? snap.missoes.itens.filter((m) => m.feito).length : 0;

  const isSubScreen =
    snap?.estado === 'skins' ||
    snap?.estado === 'loja' ||
    snap?.estado === 'missoes' ||
    snap?.estado === 'biomas';

  const subScreenTitle: Record<SubScreen, string> = {
    skins: 'Skins da Cobra',
    loja: 'Loja de Melhorias',
    missoes: 'Missões Diárias',
    biomas: 'Biomas e Chefes',
  };

  const navTabs: {id: Exclude<GameState, 'jogando' | 'pausa' | 'fim'>; label: string; icon: typeof Home}[] = [
    {id: 'inicio', label: 'Início', icon: Home},
    {id: 'skins', label: 'Skins', icon: Palette},
    {id: 'loja', label: 'Loja', icon: Store},
    {id: 'missoes', label: 'Missões', icon: Target},
    {id: 'biomas', label: 'Biomas', icon: Compass},
  ];

  const filteredShop =
    shopFilter === 'todas' ? LOJA : LOJA.filter((item) => item.categoria === shopFilter);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#09170f] select-none touch-none">
      {/* Full-bleed interactive game canvas */}
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />

      {/* Compact single-row mobile-first HUD bar */}
      {snap && (
        <header
          data-game-hud
          className="fixed inset-x-0 top-0 z-20 border-b border-white/10 bg-[#07150d]/80 backdrop-blur-md"
          style={{paddingTop: 'env(safe-area-inset-top)'}}
        >
          <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-3 px-3 sm:h-14 sm:px-5">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex flex-col leading-none">
                <span className="text-[11px] font-medium text-emerald-100/65">Pontos</span>
                <span className="mt-0.5 font-display text-lg font-bold tabular-nums text-white">
                  {snap.pontos}
                </span>
              </div>

              <div className="h-6 w-px bg-white/12" aria-hidden="true" />

              <div className="flex flex-col leading-none">
                <span className="flex items-center gap-1 text-[11px] font-medium text-amber-200/75">
                  <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {snap.modoJogo === 'boss_rush' ? 'Rush' : 'Recorde'}
                </span>
                <span className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-300">
                  {snap.modoJogo === 'boss_rush' ? snap.recordeBossRush : snap.recorde}
                </span>
              </div>

              <div className="h-6 w-px bg-white/12" aria-hidden="true" />

              <div className="flex flex-col leading-none">
                <span className="flex items-center gap-1 text-[11px] font-medium text-amber-200/75">
                  <Coins className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Moedas
                </span>
                <span className="mt-0.5 font-display text-base font-bold tabular-nums text-amber-200">
                  {snap.moedas}
                </span>
              </div>

              {snap.estado === 'jogando' && (
                <>
                  <div className="hidden h-6 w-px bg-white/12 sm:block" aria-hidden="true" />
                  <div className="hidden flex-col leading-none sm:flex">
                    <span className="text-[11px] font-medium text-emerald-100/65">
                      {snap.modoJogo === 'boss_rush' ? 'Boss Rush' : 'Bioma'}
                    </span>
                    <span className="mt-0.5 text-sm font-semibold tabular-nums text-emerald-200">
                      {snap.modoJogo === 'boss_rush'
                        ? `${snap.bossRushDerrotados} chefes · ${snap.cenarioNome}`
                        : snap.cenarioNome}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {snap.combo >= 2 && (
                <div
                  className="mr-1 flex items-center gap-1 text-amber-300"
                  title={`Combo x${snap.combo}`}
                  aria-label={`Combo x${snap.combo}`}
                >
                  <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold tabular-nums">x{snap.combo}</span>
                </div>
              )}

              {snap.fantasmaTicks > 0 && (
                <div
                  className="mr-1 flex items-center gap-1 text-cyan-200"
                  title="Modo Fantasma ativo"
                  aria-label="Modo Fantasma ativo"
                >
                  <Ghost className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden text-xs font-semibold sm:inline">Fantasma</span>
                </div>
              )}

              {snap.escudo > 0 && (
                <div
                  className="mr-1 flex items-center gap-1 text-sky-300"
                  title="Escudo ativo"
                  aria-label={`${snap.escudo} escudo ativo`}
                >
                  <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold tabular-nums">{snap.escudo}</span>
                </div>
              )}

              {snap.lentaAtiva && (
                <div
                  className="mr-1 flex items-center gap-1 text-cyan-200"
                  title="Velocidade reduzida"
                  aria-label="Velocidade reduzida ativa"
                >
                  <Snowflake className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden text-xs font-semibold sm:inline">Lenta</span>
                </div>
              )}

              {snap.chefeAtivo && (
                <div
                  className={`mr-1 flex items-center gap-1 ${BOSS_COLOR[snap.chefeTipo]}`}
                  title={`${snap.chefeNome} em campo`}
                  aria-label={`${snap.chefeNome} com ${snap.chefeVida} de vida`}
                >
                  <Skull className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden text-xs font-semibold sm:inline">{snap.chefeNome}</span>
                  <span className="text-sm font-bold tabular-nums">{snap.chefeVida}</span>
                </div>
              )}

              {snap.estado === 'jogando' && (
                <button
                  type="button"
                  onClick={() => engine?.pauseGame()}
                  aria-label="Pausar jogo"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/8 text-white transition hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-95"
                >
                  <Pause className="h-5 w-5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => engine?.toggleMute()}
                aria-label={snap.somLigado ? 'Desativar som' : 'Ativar som'}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/8 text-white transition hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-95"
              >
                {snap.somLigado ? (
                  <Volume2 className="h-5 w-5 text-[#52e37d]" />
                ) : (
                  <VolumeX className="h-5 w-5 text-white/55" />
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Toast notification */}
      {snap?.toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-4 bottom-20 z-40 mx-auto max-w-xs rounded-xl border border-[#52e37d]/35 bg-[#091b10]/90 px-4 py-2.5 text-center text-sm font-semibold text-emerald-100 shadow-lg backdrop-blur-md"
        >
          {snap.toast}
        </div>
      )}

      {/* Start Menu */}
      {snap?.estado === 'inicio' && (
        <main
          className="fixed inset-0 z-30 flex flex-col items-center justify-between overflow-y-auto bg-gradient-to-b from-[#07150d]/55 via-[#07150d]/45 to-[#07150d]/85 px-4 pt-20 pb-5 backdrop-blur-[2px]"
          style={{paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))'}}
        >
          <div className="animate-menu-reveal my-auto w-full max-w-md rounded-3xl border border-white/12 bg-[#0b1f14]/88 p-6 shadow-2xl backdrop-blur-md sm:p-7">
            <div className="flex flex-col items-center text-center">
              <h1 className="font-display text-5xl font-extrabold tracking-tight text-[#52e37d] text-balance sm:text-[3.35rem]">
                Cobrinha
              </h1>
              <p className="mt-1 text-sm font-medium tracking-[0.22em] text-emerald-100/80">
                Sobrevivência
              </p>

              <div className="animate-float-slow my-4 flex items-center justify-center">
                <SkinPreview skin={activeSkin} scale={1.38} width={144} height={78} />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium text-emerald-100/75 tabular-nums">
                <span className="text-white">{activeSkin.nome}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {snap.modoJogo === 'boss_rush'
                    ? `Recorde Rush ${snap.recordeBossRush}`
                    : `Recorde ${snap.recorde}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">{snap.moedas} moedas</span>
              </div>

              {/* Game Mode Selector */}
              <div
                role="tablist"
                aria-label="Modo de jogo"
                className="mt-4 grid w-full grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#07150d]/85 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={snap.modoJogo === 'classico'}
                  onClick={() => engine?.setGameMode('classico')}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition ${
                    snap.modoJogo === 'classico'
                      ? 'bg-[#23914b] text-white'
                      : 'text-emerald-100/70 hover:text-white'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Clássico
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={snap.modoJogo === 'boss_rush'}
                  onClick={() => engine?.setGameMode('boss_rush')}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition ${
                    snap.modoJogo === 'boss_rush'
                      ? 'bg-amber-600 text-white'
                      : 'text-emerald-100/70 hover:text-white'
                  }`}
                >
                  <Swords className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Boss Rush
                </button>
              </div>

              {snap.modoJogo === 'classico' ? (
                <button
                  type="button"
                  onClick={() => engine?.openScreen('biomas')}
                  className="mt-2.5 flex min-h-[40px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/6 px-3.5 text-xs text-emerald-100/80 transition hover:bg-white/10"
                >
                  <span>
                    Mapa inicial:{' '}
                    <strong className="text-white">{CENARIOS[snap.cenarioSelecionado].nome}</strong>
                  </span>
                  <span className="font-semibold text-[#52e37d]">Trocar</span>
                </button>
              ) : (
                <div className="mt-2.5 flex min-h-[40px] w-full items-center justify-center rounded-xl border border-amber-400/20 bg-amber-500/10 px-3.5 text-xs font-medium text-amber-200">
                  Enfrente os {CENARIOS.length} chefes em sequência · +20 moedas por chefe
                </div>
              )}

              <button
                type="button"
                onClick={() => engine?.startGame()}
                className="mt-3.5 flex h-14 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl bg-[#23914b] px-6 font-display text-xl font-bold text-white shadow-lg shadow-emerald-950/50 transition hover:bg-[#28a656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98]"
              >
                <Play className="h-5 w-5 fill-current shrink-0" aria-hidden="true" />
                {snap.modoJogo === 'boss_rush' ? 'Iniciar Boss Rush' : 'Jogar agora'}
              </button>

              <nav
                aria-label="Menus do jogo"
                className="mt-3 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                <button
                  type="button"
                  onClick={() => engine?.openScreen('skins')}
                  className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/7 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98]"
                >
                  <Palette className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  <span>Skins</span>
                  <span className="text-[11px] font-normal tabular-nums text-white/60">
                    {snap.desbloqueadas.length}/{SKINS.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => engine?.openScreen('loja')}
                  className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/7 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98]"
                >
                  <Store className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>Loja</span>
                  <span className="text-[11px] font-normal tabular-nums text-white/60">
                    {unlockedUpgradesCount}/{LOJA.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => engine?.openScreen('missoes')}
                  className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/7 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98]"
                >
                  <Target className="h-4 w-4 text-violet-300" aria-hidden="true" />
                  <span>Missões</span>
                  <span className="text-[11px] font-normal tabular-nums text-white/60">
                    {completedMissionsCount}/{snap.missoes.itens.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => engine?.openScreen('biomas')}
                  className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/7 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98]"
                >
                  <Compass className="h-4 w-4 text-[#52e37d]" aria-hidden="true" />
                  <span>Biomas</span>
                  <span className="text-[11px] font-normal tabular-nums text-white/60">
                    {CENARIOS.length} mapas
                  </span>
                </button>
              </nav>

              {/* Inline Audio & Volume control */}
              <div className="mt-4 w-full border-t border-white/10 pt-3.5">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => engine?.toggleMute()}
                    className="flex min-h-[44px] items-center gap-2 whitespace-nowrap text-xs font-semibold text-emerald-100/90 transition hover:text-white"
                  >
                    {snap.somLigado ? (
                      <Volume2 className="h-4 w-4 text-[#52e37d]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-white/50" aria-hidden="true" />
                    )}
                    {snap.somLigado ? 'Som e música ativos' : 'Som desativado'}
                  </button>
                  <span className="text-xs font-semibold tabular-nums text-emerald-200/80">
                    {snap.somLigado ? `${Math.round(snap.volume * 100)}%` : 'Mudo'}
                  </span>
                </div>
                <input
                  aria-label="Volume do jogo"
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={snap.somLigado ? snap.volume : 0}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value);
                    if (!snap.somLigado && nextVal > 0) engine?.toggleMute();
                    engine?.setVolume(nextVal);
                  }}
                  className="game-slider mt-1 w-full"
                  style={{
                    background: `linear-gradient(to right, #52e37d 0%, #52e37d ${(snap.somLigado ? snap.volume : 0) * 100}%, rgba(255,255,255,0.14) ${(snap.somLigado ? snap.volume : 0) * 100}%, rgba(255,255,255,0.14) 100%)`,
                  }}
                />
              </div>

              <div className="mt-3.5 w-full border-t border-white/10 pt-3 text-xs leading-relaxed text-emerald-100/70">
                <p>Maçã falsa mata · Fantasma atravessa paredes · Chefão a cada 10 pts</p>
                <p className="mt-0.5 text-emerald-100/55">
                  Deslize para virar · Toque duplo ou Shift dá Arrancada
                </p>
              </div>
            </div>
          </div>

          <footer className="mt-3 flex flex-col items-center gap-2 text-center">
            <PWAInstallButton />
            <span className="text-xs font-medium text-emerald-200/65">
              Criado por Kauã Reymon
            </span>
          </footer>
        </main>
      )}

      {/* Unified Sub-Screen Shell: Skins, Loja, Missões, Biomas */}
      {snap && isSubScreen && (
        <section
          aria-label={subScreenTitle[snap.estado as SubScreen]}
          className="fixed inset-0 z-30 flex flex-col bg-[#08160e]/90 pt-12 backdrop-blur-md sm:pt-14"
        >
          {/* Sticky Sub-screen Header */}
          <div className="border-b border-white/10 bg-[#0b1f14]/85 px-4 py-3">
            <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => engine?.openScreen('inicio')}
                  aria-label="Voltar ao início"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/8 text-white transition hover:bg-white/14 active:scale-95"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold text-white sm:text-2xl">
                    {subScreenTitle[snap.estado as SubScreen]}
                  </h2>
                  <p className="flex items-center gap-2 text-xs text-emerald-100/70 tabular-nums">
                    <span className="flex items-center gap-1 font-semibold text-amber-300">
                      <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                      {snap.moedas} moedas
                    </span>
                    <span aria-hidden="true">·</span>
                    {snap.estado === 'skins' && (
                      <span>
                        {snap.desbloqueadas.length}/{SKINS.length} liberadas
                      </span>
                    )}
                    {snap.estado === 'loja' && (
                      <span>
                        {unlockedUpgradesCount}/{LOJA.length} ativos
                      </span>
                    )}
                    {snap.estado === 'missoes' && (
                      <span>
                        {completedMissionsCount}/{snap.missoes.itens.length} concluídas
                      </span>
                    )}
                    {snap.estado === 'biomas' && (
                      <span>
                        {snap.biomasDesbloqueados.length}/{CENARIOS.length} liberados
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Sub-Screen Content */}
          <div className="flex-1 overflow-y-auto px-4 py-5 pb-24">
            <div className="animate-menu-reveal mx-auto max-w-2xl">
              {/* SKINS VIEW */}
              {snap.estado === 'skins' && (
                <>
                  {/* Selected Skin Spotlight */}
                  <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-[#52e37d]/35 bg-[#10291b]/90 px-4 py-3.5">
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[#52e37d]">Skin equipada</span>
                      <div className="mt-0.5 font-display text-xl font-bold text-white">
                        {activeSkin.nome}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-emerald-100/70">
                        <span className={RARITY_STYLE[activeSkin.raridade].text}>
                          {RARITY_STYLE[activeSkin.raridade].label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Padrão {PATTERN_LABEL[activeSkin.padrao] || activeSkin.padrao}</span>
                      </div>
                    </div>
                    <SkinPreview skin={activeSkin} scale={1.18} width={114} height={64} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {SKINS.map((S, i) => {
                      const selected = snap.skin === i;
                      const unlocked = snap.desbloqueadas.includes(i);
                      const canAfford = snap.moedas >= S.custo;
                      const rarity = RARITY_STYLE[S.raridade];
                      return (
                        <button
                          key={S.nome}
                          type="button"
                          onClick={() => engine?.selectOrBuySkin(i)}
                          className={`flex min-h-[168px] flex-col items-center justify-between rounded-2xl border p-3.5 text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98] ${
                            selected
                              ? 'border-[#52e37d] bg-emerald-400/14'
                              : `${rarity.border} bg-[#0e2317]/85 hover:bg-[#132e1e]`
                          }`}
                        >
                          <span className={`text-xs font-semibold ${rarity.text}`}>
                            {rarity.label}
                          </span>
                          <SkinPreview skin={S} scale={0.96} width={96} height={54} />
                          <div>
                            <div className="font-display text-sm font-bold text-white leading-tight">
                              {S.nome}
                            </div>
                            <div className="mt-0.5 text-xs text-white/55">
                              {PATTERN_LABEL[S.padrao] || S.padrao}
                            </div>
                          </div>
                          {selected ? (
                            <span className="flex items-center gap-1 text-xs font-semibold text-[#52e37d]">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Em uso
                            </span>
                          ) : unlocked ? (
                            <span className="text-xs font-semibold text-emerald-100/85">
                              Equipar
                            </span>
                          ) : (
                            <span
                              className={`flex items-center gap-1 text-xs font-bold tabular-nums ${
                                canAfford ? 'text-amber-300' : 'text-rose-300'
                              }`}
                            >
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              {S.custo} moedas
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* SHOP VIEW */}
              {snap.estado === 'loja' && (
                <>
                  {/* Interactive category filter control */}
                  <div
                    role="tablist"
                    aria-label="Filtrar melhorias"
                    className="mb-4 inline-flex w-full items-center gap-1 rounded-xl border border-white/10 bg-[#0d2116] p-1 sm:w-auto"
                  >
                    {(
                      [
                        {id: 'todas', label: 'Todas'},
                        {id: 'sobrevivencia', label: 'Sobrevivência'},
                        {id: 'tesouros', label: 'Tesouros'},
                      ] as const
                    ).map((tab) => {
                      const active = shopFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setShopFilter(tab.id)}
                          className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition sm:flex-initial ${
                            active
                              ? 'bg-[#23914b] text-white'
                              : 'text-emerald-100/70 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {filteredShop.map((u) => {
                      const owned = !!snap.upgrades[u.id];
                      const canAfford = snap.moedas >= u.custo;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => engine?.buyUpgrade(u.id)}
                          className={`flex min-h-[82px] w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98] ${
                            owned
                              ? 'border-[#52e37d]/70 bg-emerald-400/12'
                              : 'border-white/12 bg-[#0e2317]/85 hover:bg-[#132e1e]'
                          }`}
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/6">
                            {renderUpgradeIcon(u.id)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-display text-base font-bold text-white leading-tight">
                              {u.nome}
                            </div>
                            <div className="mt-1 text-xs leading-snug text-emerald-100/75">
                              {u.desc}
                            </div>
                          </div>
                          {owned ? (
                            <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#52e37d]">
                              <Check className="h-4 w-4" aria-hidden="true" />
                              Ativo
                            </span>
                          ) : (
                            <span
                              className={`flex shrink-0 items-center gap-1 whitespace-nowrap font-display text-sm font-bold tabular-nums ${
                                canAfford ? 'text-amber-300' : 'text-rose-300'
                              }`}
                            >
                              <Coins className="h-4 w-4" aria-hidden="true" />
                              {u.custo}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* MISSIONS VIEW */}
              {snap.estado === 'missoes' && (
                <div className="flex flex-col gap-3">
                  <div
                    className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      completedMissionsCount >= snap.missoes.itens.length
                        ? 'border-amber-400/60 bg-amber-500/15'
                        : 'border-white/12 bg-[#10271a]/90'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                        <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                        Bônus {snap.missoes.itens.length}/{snap.missoes.itens.length} Missões
                      </div>
                      <p className="mt-0.5 text-xs text-emerald-100/75">
                        {completedMissionsCount >= snap.missoes.itens.length
                          ? 'Todas concluídas! Resgate +120 moedas e libere novas missões.'
                          : `Conclua todas as ${snap.missoes.itens.length} missões para ganhar +120 moedas extras (${completedMissionsCount}/${snap.missoes.itens.length}).`}
                      </p>
                    </div>
                    {completedMissionsCount >= snap.missoes.itens.length ? (
                      <button
                        type="button"
                        onClick={() => engine?.claimMissionBonus()}
                        className="flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 transition hover:bg-amber-400 active:scale-[0.98]"
                      >
                        <Coins className="h-4 w-4" aria-hidden="true" />
                        Resgatar +120 moedas e renovar
                      </button>
                    ) : (
                      <span className="flex shrink-0 items-center gap-1 whitespace-nowrap font-display text-sm font-bold tabular-nums text-amber-300">
                        +120
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  {snap.missoes.itens.map((m) => {
                    const prog = Math.min(m.alvo, m.prog);
                    const pct = m.alvo > 0 ? Math.min(100, Math.round((prog / m.alvo) * 100)) : 0;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-2xl border px-4 py-4 ${
                          m.feito
                            ? 'border-[#52e37d]/70 bg-emerald-400/12'
                            : 'border-white/12 bg-[#0e2317]/85'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-display text-base font-bold text-white">
                              {m.desc}
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs tabular-nums text-emerald-100/75">
                              <span>
                                {prog} / {m.alvo}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{m.feito ? 'Concluída' : `${pct}%`}</span>
                            </div>
                          </div>
                          <span
                            className={`flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-bold tabular-nums ${
                              m.feito ? 'text-[#52e37d]' : 'text-amber-300'
                            }`}
                          >
                            {m.feito && <Check className="h-4 w-4" aria-hidden="true" />}
                            +{m.rec}
                            <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full origin-left rounded-full transition-transform duration-300 ${
                              m.feito ? 'bg-[#52e37d]' : 'bg-violet-400'
                            }`}
                            style={{transform: `scaleX(${pct / 100})`}}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* BIOMES & BOSSES VIEW */}
              {snap.estado === 'biomas' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {CENARIOS.map((cen, idx) => {
                    const meta = BIOME_BOSS_META[cen.nome] || {
                      boss: 'Guardião',
                      poder: 'Especial',
                      desc: '',
                    };
                    const rec = snap.recordesCenario[idx] || 0;
                    const unlocked = snap.biomasDesbloqueados.includes(idx);
                    const selected = snap.cenarioSelecionado === idx;
                    const cost = cen.custo;
                    const canAfford = snap.moedas >= cost;
                    return (
                      <button
                        key={cen.nome}
                        type="button"
                        onClick={() => engine?.selectOrUnlockBiome(idx)}
                        className={`overflow-hidden rounded-2xl border text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52e37d] active:scale-[0.98] ${
                          selected
                            ? 'border-[#52e37d] bg-emerald-400/14'
                            : unlocked
                              ? 'border-white/14 bg-[#0e2317]/88 hover:bg-[#132e1e]'
                              : 'border-white/10 bg-[#0b1b12]/80 hover:bg-[#102619]'
                        }`}
                      >
                        <div
                          className="h-1.5 w-full"
                          style={{
                            background: `linear-gradient(90deg, ${cen.terraA}, ${cen.bordaCor})`,
                          }}
                          aria-hidden="true"
                        />
                        <div className="p-4">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-display text-lg font-bold text-white">
                              {idx + 1}. {cen.nome}
                            </h3>
                            <span className="text-xs font-semibold tabular-nums text-amber-300">
                              Recorde {rec}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-emerald-100/75">
                            {meta.desc}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/8 pt-2.5 text-xs text-emerald-100/75 tabular-nums">
                            <span>
                              Chefe: <strong className="text-white">{meta.boss}</strong> ({meta.poder})
                            </span>
                            {selected ? (
                              <span className="flex shrink-0 items-center gap-1 font-semibold text-[#52e37d]">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Mapa inicial
                              </span>
                            ) : unlocked ? (
                              <span className="shrink-0 font-semibold text-emerald-200">
                                Usar mapa
                              </span>
                            ) : (
                              <span
                                className={`flex shrink-0 items-center gap-1 font-bold ${
                                  canAfford ? 'text-amber-300' : 'text-rose-300'
                                }`}
                              >
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                {cost} moedas
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Thumb-Zone Navigation Bar */}
          <nav
            aria-label="Navegação rápida"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#08160e]/92 backdrop-blur-md"
            style={{paddingBottom: 'env(safe-area-inset-bottom)'}}
          >
            <div className="mx-auto grid h-12 max-w-2xl grid-cols-5 items-center px-2 sm:h-14">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const active = snap.estado === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => engine?.openScreen(tab.id)}
                    className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl transition active:scale-95 ${
                      active
                        ? 'text-[#52e37d]'
                        : 'text-emerald-100/60 hover:text-emerald-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span className="text-[11px] font-semibold tracking-tight">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </section>
      )}

      {/* Pause Overlay */}
      {snap?.estado === 'pausa' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06120b]/70 px-5 backdrop-blur-sm">
          <div className="animate-menu-reveal w-full max-w-sm rounded-3xl border border-white/12 bg-[#0b1f14]/92 p-6 shadow-2xl">
            <div className="text-center">
              <h2 className="font-display text-3xl font-extrabold text-white">Jogo Pausado</h2>
              <p className="mt-1.5 text-sm font-medium tabular-nums text-emerald-100/80">
                {snap.pontos} pontos · {CENARIOS[snap.cenarioAtual].nome}
                {snap.escudo > 0 ? ` · ${snap.escudo} escudo` : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => engine?.resumeGame()}
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#23914b] font-display text-lg font-bold text-white transition hover:bg-[#28a656] active:scale-[0.98]"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              Continuar
            </button>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => engine?.startGame()}
                className="flex h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/8 text-sm font-semibold text-white transition hover:bg-white/14 active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reiniciar
              </button>
              <button
                type="button"
                onClick={() => engine?.openScreen('inicio')}
                className="flex h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/8 text-sm font-semibold text-white transition hover:bg-white/14 active:scale-[0.98]"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Menu
              </button>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-emerald-100/85">
                <label htmlFor="game-volume" className="flex items-center gap-2">
                  {snap.somLigado ? (
                    <Volume2 className="h-4 w-4 text-[#52e37d]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-white/50" aria-hidden="true" />
                  )}
                  Volume do áudio
                </label>
                <span className="tabular-nums">
                  {snap.somLigado ? `${Math.round(snap.volume * 100)}%` : 'Mudo'}
                </span>
              </div>
              <input
                id="game-volume"
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={snap.somLigado ? snap.volume : 0}
                onChange={(e) => {
                  const nextVal = Number(e.target.value);
                  if (!snap.somLigado && nextVal > 0) engine?.toggleMute();
                  engine?.setVolume(nextVal);
                }}
                className="game-slider w-full"
                style={{
                  background: `linear-gradient(to right, #52e37d 0%, #52e37d ${(snap.somLigado ? snap.volume : 0) * 100}%, rgba(255,255,255,0.14) ${(snap.somLigado ? snap.volume : 0) * 100}%, rgba(255,255,255,0.14) 100%)`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Weather banner + Dash button during active gameplay */}
      {snap?.estado === 'jogando' && snap.eventoClima && (
        <div className="pointer-events-none fixed inset-x-0 top-14 z-20 flex justify-center px-4 sm:top-16">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#07150d]/82 px-3 py-1 text-xs font-semibold text-emerald-100 shadow-md backdrop-blur-md">
            <CloudRain className="h-3.5 w-3.5 text-[#52e37d]" aria-hidden="true" />
            <span>{snap.eventoClima}</span>
          </div>
        </div>
      )}

      {snap?.estado === 'jogando' && (
        <button
          type="button"
          onTouchStart={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => engine?.triggerDash()}
          disabled={!snap.dashPronto}
          aria-label={snap.dashPronto ? 'Usar Arrancada' : 'Arrancada recarregando'}
          title="Arrancada (Shift ou toque duplo)"
          className={`fixed right-4 z-20 flex h-14 w-14 flex-col items-center justify-center overflow-hidden rounded-2xl border shadow-xl backdrop-blur-md transition active:scale-95 ${
            snap.dashPronto
              ? 'border-[#52e37d]/70 bg-[#143d25]/90 text-[#86ffb0] hover:bg-[#1a5231]'
              : 'border-white/12 bg-[#07150d]/75 text-white/55'
          }`}
          style={{bottom: 'max(1.25rem, env(safe-area-inset-bottom))'}}
        >
          {!snap.dashPronto && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#52e37d]/20 transition-all duration-150"
              style={{height: `${snap.dashPct}%`}}
              aria-hidden="true"
            />
          )}
          <Zap className="relative z-10 h-5 w-5" aria-hidden="true" />
          <span className="relative z-10 text-[10px] font-bold tracking-tight">Dash</span>
        </button>
      )}

      {/* Game Over Overlay */}
      {snap?.estado === 'fim' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[#06120b]/65 px-5 pt-20 pb-6 backdrop-blur-[2px]"
          style={{paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))'}}
        >
          <div className="animate-menu-reveal w-full max-w-sm rounded-3xl border border-white/12 bg-[#0b1f14]/92 p-6 text-center shadow-2xl">
            <h2 className="font-display text-3xl font-extrabold text-[#ff6e6e]">Fim de Jogo</h2>
            {snap.morreuFalsa && (
              <p className="mt-1 text-xs font-semibold text-purple-200">
                Você mordeu a maçã envenenada!
              </p>
            )}

            <div className="mt-4 font-display text-4xl font-extrabold tabular-nums text-white">
              {snap.pontos} <span className="text-xl font-bold text-emerald-100/75">pontos</span>
            </div>
            {snap.novoRecorde && (
              <p className="mt-1 text-xs font-bold text-amber-300">
                {snap.modoJogo === 'boss_rush' ? 'Novo recorde Boss Rush!' : 'Novo recorde pessoal!'}
              </p>
            )}

            <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3 text-xs tabular-nums">
              <div>
                <div className="text-emerald-100/60">
                  {snap.modoJogo === 'boss_rush' ? 'Recorde Rush' : 'Recorde'}
                </div>
                <div className="mt-0.5 font-display text-base font-bold text-amber-300">
                  {snap.modoJogo === 'boss_rush' ? snap.recordeBossRush : snap.recorde}
                </div>
              </div>
              <div>
                <div className="truncate px-1 text-emerald-100/60">
                  {snap.modoJogo === 'boss_rush' ? 'Chefes' : snap.cenarioNome}
                </div>
                <div className="mt-0.5 font-display text-base font-bold text-white">
                  {snap.modoJogo === 'boss_rush' ? snap.bossRushDerrotados : scenarioRecord}
                </div>
              </div>
              <div>
                <div className="text-emerald-100/60">Moedas</div>
                <div className="mt-0.5 font-display text-base font-bold text-amber-200">
                  {snap.moedas}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => engine?.startGame()}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#23914b] font-display text-lg font-bold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-[#28a656] active:scale-[0.98]"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              Jogar novamente
            </button>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => engine?.openScreen('loja')}
                className="flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/8 text-xs font-semibold text-white transition hover:bg-white/14 active:scale-[0.98]"
              >
                <Store className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                Loja
              </button>
              <button
                type="button"
                onClick={() => engine?.openScreen('skins')}
                className="flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/8 text-xs font-semibold text-white transition hover:bg-white/14 active:scale-[0.98]"
              >
                <Palette className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                Skins
              </button>
              <button
                type="button"
                onClick={() => engine?.openScreen('inicio')}
                className="flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/8 text-xs font-semibold text-white transition hover:bg-white/14 active:scale-[0.98]"
              >
                <Home className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
                Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
